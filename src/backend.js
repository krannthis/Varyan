// Replaces the claude.ai artifact runtime (claude.use("user" | "db" | "assets")) with Firebase,
// so app.js can stay almost unchanged. Auth = phone OTP, db = Firestore, photos = Firebase Storage.
import { initializeApp } from "firebase/app";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signOut,
  deleteUser, signInWithCredential, reauthenticateWithCredential, PhoneAuthProvider,
  signInWithPhoneNumber, RecaptchaVerifier, GoogleAuthProvider, signInWithPopup, reauthenticateWithPopup
} from "firebase/auth";
import {
  initializeFirestore, persistentLocalCache, collection, doc, query, orderBy, limit, onSnapshot,
  addDoc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, where
} from "firebase/firestore";
import { getStorage, ref, uploadBytes } from "firebase/storage";
import { Capacitor } from "@capacitor/core";
import { FirebaseAuthentication } from "@capacitor-firebase/authentication";
import { firebaseConfig, SUPPORT_EMAIL, LEGAL_URL } from "./firebase-config.js";

window.SUPPORT_EMAIL = SUPPORT_EMAIL;
window.LEGAL_URL = LEGAL_URL;
const configured = !String(firebaseConfig.apiKey).startsWith("YOUR");
const native = Capacitor.isNativePlatform();

window.blobUrl = id =>
  `https://firebasestorage.googleapis.com/v0/b/${firebaseConfig.storageBucket}/o/photos%2F${id}?alt=media`;

if (!configured) {
  // Demo mode: the app falls back to its built-in sample data.
  window.claude = { use: async () => null };
} else {
  const app = initializeApp(firebaseConfig);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const fs = initializeFirestore(app, { localCache: persistentLocalCache() }); // offline cache of recent data
  const storage = getStorage(app);

  // ---------- phone sign-in dialog ----------
  let dlg;
  function buildDialog() {
    dlg = document.createElement("dialog");
    dlg.id = "dlogin";
    dlg.innerHTML = `<div class="lgwrap"><div class="lgside"><div class="lgbrand"><span class="logo" style="width:36px;height:36px"><svg viewBox="0 0 120 120"  role="img" aria-label="VARYAN"><rect width="120" height="120" rx="28" fill="#3a3fd1"/><path d="M60 106 C34 78 30 62 30 50 a30 30 0 0 1 60 0 c0 12 -4 28 -30 56 Z" fill="#fff"/><path d="M46 50 L57 62 L76 38" stroke="#0d7a55" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></span><b>VARYAN</b></div>
      <h1>Discover. Verify. Own.</h1><p>Verified listings, local government offices and construction costs in one place.</p></div>
      <form method="dialog" id="lgf" class="lgmain">
      <h2 id="lgt">Sign in to VARYAN</h2>
      ${native ? "" : `<button type="button" id="lgg" class="btn" style="width:100%;justify-content:center;font-weight:600">Continue with Google (free)</button><p class="meta" style="text-align:center;margin:8px 0">or use your mobile number</p>`}
      <p class="meta" id="lgm">Enter your mobile number. We will text you a 6-digit code.</p>
      <label>Mobile number<input id="lgp" type="tel" inputmode="tel" autocomplete="tel" value="+91 " maxlength="18"></label>
      <label id="lgcl" style="display:none">6-digit code<input id="lgc" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label>
      <p class="meta" id="lge" role="alert" style="color:#c0392b;min-height:1.2em"></p>
      <div id="rc"></div>
      <div class="btns"><button type="button" id="lgx">Cancel</button><button type="button" id="lgs" style="color:var(--accf);background:var(--acc)">Send code</button></div>
      <p class="note">By signing in you agree to the Terms and Privacy Policy in the Account screen.</p>
    </form></div>`;
    document.body.appendChild(dlg);
  }

  // Resolves with a PhoneAuthProvider credential once the user has typed a valid code; rejects on cancel.
  function phoneCredential(title) {
    if (!dlg) buildDialog();
    const $ = id => dlg.querySelector("#" + id);
    $("lgt").textContent = title || "Sign in to VARYAN";
    $("lgcl").style.display = "none"; $("lgc").value = ""; $("lge").textContent = "";
    $("lgp").disabled = false; $("lgs").textContent = "Send code"; $("lgs").disabled = false;
    $("lgm").textContent = "Enter your mobile number. We will text you a 6-digit code.";
    return new Promise((resolve, reject) => {
      let verificationId = null, sending = false, verifier = null, handle = null;
      const done = fn => { if (handle) handle.remove(); if (verifier) { try { verifier.clear(); } catch (e) {} } $("rc").innerHTML = ""; dlg.close(); fn(); };
      $("lgx").onclick = () => done(() => reject(new Error("cancelled")));
      if ($("lgg")) $("lgg").onclick = () => done(() => resolve("google"));
      dlg.oncancel = e => { e.preventDefault(); $("lgx").click(); };
      $("lgs").onclick = async () => {
        $("lge").textContent = "";
        if (sending) return;
        try {
          if (!verificationId) {
            const num = $("lgp").value.replace(/[^\d+]/g, "");
            if (!/^\+\d{10,15}$/.test(num)) { $("lge").textContent = "Enter the number with country code, like +91 98765 43210."; return; }
            sending = true; $("lgs").disabled = true;
            if (native) {
              const got = new Promise((res, rej) => {
                FirebaseAuthentication.addListener("phoneCodeSent", ev => res(ev.verificationId)).then(h => { handle = h; });
                FirebaseAuthentication.addListener("phoneVerificationFailed", ev => rej(new Error(ev.message || "Verification failed")));
                setTimeout(() => rej(new Error("Timed out. Check your network and try again.")), 60000);
              });
              FirebaseAuthentication.signInWithPhoneNumber({ phoneNumber: num }).catch(() => {});
              verificationId = await got;
            } else {
              if (verifier) { try { verifier.clear(); } catch (e) {} verifier = null; }
              const host = $("rc"); host.innerHTML = "";
              const slot = document.createElement("div"); host.appendChild(slot);
              verifier = new RecaptchaVerifier(auth, slot, { size: "invisible" });
              verificationId = (await signInWithPhoneNumber(auth, num, verifier)).verificationId;
            }
            $("lgcl").style.display = "block"; $("lgp").disabled = true; $("lgs").textContent = "Verify";
            $("lgm").textContent = "Code sent to " + num + ".";
            $("lgc").focus();
          } else {
            const code = $("lgc").value.replace(/\D/g, "");
            if (code.length !== 6) { $("lge").textContent = "Enter the 6-digit code."; return; }
            const cred = PhoneAuthProvider.credential(verificationId, code);
            done(() => resolve(cred));
            return;
          }
        } catch (e) {
          $("lge").textContent = (e && e.message) ? e.message.replace("Firebase: ", "") : "Could not send the code.";
          verificationId = null;
          if (verifier) { try { verifier.clear(); } catch (x) {} verifier = null; }
          $("rc").innerHTML = "";
        } finally { sending = false; $("lgs").disabled = false; }
      };
      dlg.showModal();
    });
  }

  let pending = null;
  async function need() {
    await auth.authStateReady();
    if (auth.currentUser) return auth.currentUser.uid;
    if (!pending) {
      pending = phoneCredential("Sign in to continue")
        .then(c => c === "google" ? signInWithPopup(auth, new GoogleAuthProvider()) : signInWithCredential(auth, c))
        .then(r => r.user.uid)
        .finally(() => { pending = null; });
    }
    return pending;
  }

  async function deleteAll(q) { const s = await getDocs(q); await Promise.all(s.docs.map(d => deleteDoc(d.ref))); }
  async function deleteAccount() {
    const u = auth.currentUser; if (!u) return;
    const uid = u.uid;
    // A fresh sign-in is required by Firebase before deleting an account.
    if (u.providerData.some(p => p.providerId === "google.com")) await reauthenticateWithPopup(u, new GoogleAuthProvider());
    else await reauthenticateWithCredential(u, await phoneCredential("Confirm it is you"));
    for (const c of ["dealers"]) {
      const mine = await getDocs(query(collection(fs, c), where("owner", "==", uid)));
      for (const d of mine.docs) { await deleteAll(collection(fs, c + "/" + d.id + "/items")); await deleteDoc(d.ref); }
    }
    for (const c of ["listings", "entries"]) await deleteAll(query(collection(fs, c), where("owner", "==", uid)));
    await deleteAll(query(collection(fs, "ratings"), where("u", "==", uid)));
    for (const k of ["favs", "checks", "blocks"]) await deleteDoc(doc(fs, "data/users/" + uid + "/" + k)).catch(() => {});
    await deleteUser(u);
  }

  // ---------- the three "capabilities" app.js asks for ----------
  const user = {
    id: async () => { await auth.authStateReady(); return auth.currentUser ? auth.currentUser.uid : null; },
    canEdit: async () => {
      if (!auth.currentUser) return false;
      try { return (await getDoc(doc(fs, "admins/" + auth.currentUser.uid))).exists(); } catch (e) { return false; }
    },
    role: async () => {
      if (!auth.currentUser) return "";
      try {
        const s = await getDoc(doc(fs, "admins/" + auth.currentUser.uid));
        if (!s.exists()) return "";
        const r = s.data().role;
        return ["owner", "verifier", "editor"].includes(r) ? r : "owner";
      } catch (e) { return ""; }
    },
    onChange: cb => onAuthStateChanged(auth, cb),
    phone: () => (auth.currentUser && (auth.currentUser.phoneNumber || auth.currentUser.email)) || "",
    require: need,
    signOut: () => signOut(auth),
    remove: deleteAccount
  };

  function coll(path, qs = []) {
    return {
      orderBy: (f, d = "asc") => coll(path, [...qs, orderBy(f, d)]),
      limit: n => coll(path, [...qs, limit(n)]),
      where: (f, op, v) => coll(path, [...qs, where(f, op, v)]),
      onSnapshot: (ok, err) => onSnapshot(qs.length ? query(collection(fs, path), ...qs) : collection(fs, path), ok, err),
      add: async o => { await need(); return addDoc(collection(fs, path), o); }
    };
  }
  const db = {
    collection: p => coll(p),
    doc: p => {
      const r = doc(fs, p);
      return {
        onSnapshot: (ok, err) => onSnapshot(r, s => ok({ exists: s.exists(), data: () => s.data(), id: s.id }), err),
        set: async o => { await need(); return setDoc(r, o); },
        update: async o => { await need(); return updateDoc(r, o); },
        delete: async () => { await need(); return deleteDoc(r); }
      };
    }
  };

  const assets = {
    upload: async blob => {
      await need();
      const b = new Uint8Array(16); crypto.getRandomValues(b);
      const id = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
      await uploadBytes(ref(storage, "photos/" + id), blob, { contentType: blob.type || "image/jpeg" });
      return { id };
    }
  };

  window.claude = { use: async n => ({ user, db, assets }[n] || null) };
}
