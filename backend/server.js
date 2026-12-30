require('dotenv').config();

const App = require('./app');

const application = new App();

application.start().catch((error) => {
  console.error(error);
  process.exit(1);
});
