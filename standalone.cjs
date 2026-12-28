const fs = require("fs"),
  read = (p) => fs.readFileSync("dist/" + p, "utf8"),
  data = (p, m) =>
    "data:" + m + ";base64," + fs.readFileSync("dist/" + p).toString("base64");
let html = read("index.html")
  .replace(/<link rel="manifest".*?>/, "")
  .replaceAll("./192.png", data("192.png", "image/png"))
  .replace(
    /<link rel="stylesheet" crossorigin href=".\/(.*?)">/,
    (_, p) =>
      "<style>" +
      read(p).replace(/\.\/(.*?woff2)/, (_, f) =>
        data("assets/" + f, "font/woff2"),
      ) +
      "</style>",
  )
  .replace(
    /<script type="module" crossorigin src=".\/(.*?)"><\/script>/,
    (_, p) =>
      '<script type="module">' +
      read(p)
        .replaceAll("./logo.svg", data("logo.svg", "image/svg+xml"))
        .replace(
          "navigator.serviceWorker.register",
          'location.protocol!=="file:"&&navigator.serviceWorker.register',
        ) +
      "</script>",
  );
fs.writeFileSync("../outputs/Folio.html", html);
