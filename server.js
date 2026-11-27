const app = require('./src/app');
const config = require('./src/config');

app.listen(config.port, () => {
  console.log(`Server jalan di http://localhost:${config.port}`);
  console.log(`Swagger di http://localhost:${config.port}/api-docs`);
});
