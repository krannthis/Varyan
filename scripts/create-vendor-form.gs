// Creates the VARYAN vendor sign-up form (and a response sheet) in YOUR Google account.
// How: open script.google.com > New project > paste this > Run createVendorForm > allow access.
// The links appear under View > Logs (or Execution log).
function createVendorForm() {
  const form = FormApp.create('VARYAN: list your business (free)');
  form.setDescription('Join VARYAN, a free app for property and construction in Hyderabad. We show only the details you give here, and only because you agree below. You can ask us to remove your listing any time.');
  form.setCollectEmail(false);
  form.addTextItem().setTitle('Business name').setRequired(true);
  form.addListItem().setTitle('What do you sell or do?').setRequired(true).setChoiceValues(
    ['sand','cement','brick','tiles','iron','paint','sanitary','plumbing','wood','electrical','engineer','architect','interior']);
  form.addListItem().setTitle('Area').setRequired(true).setChoiceValues(
    ['Hyderabad','Kushaiguda','Narsingi','Kokapet','Gachibowli','Manikonda','Wanaparthy']);
  form.addTextItem().setTitle('Pincode').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[0-9]{6}$').setHelpText('6 digits').build());
  form.addTextItem().setTitle('Phone number').setRequired(true);
  form.addTextItem().setTitle('UPI ID (optional, for example shop@upi)').setRequired(false);
  form.addCheckboxItem().setTitle('Consent').setRequired(true)
    .setChoiceValues(['I agree to be listed on VARYAN with these details']);
  const sheet = SpreadsheetApp.create('VARYAN vendor responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  Logger.log('Share this link with vendors: ' + form.getPublishedUrl());
  Logger.log('Edit the form: ' + form.getEditUrl());
  Logger.log('Responses sheet: ' + sheet.getUrl());
}
