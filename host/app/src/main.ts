import "./lib/docsEmbed";
import "@0001-labs/design-system-1/ds1/1-root/one.css";
import "@0001-labs/design-system-1/ds1/2-core/ds-icon";
import "./app.css";
import "./docs-embed.css";
import "./shell.css";
import "./Root";

document.getElementById("root")!.replaceChildren(document.createElement("ds1-root"));
