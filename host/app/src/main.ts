import "@0001-labs/design-system-1/ds1/1-root/one.css";
import "@0001-labs/design-system-1/ds1/2-core/ds-icon";
import "./app.css";
import "./docs-embed.css";
import "./shell.css";
import "@0001-labs/design-system-1/ds1/1-root/grid";
import { startAppScale } from "@0001-labs/design-system-1/ds1/4-page/app-scale";
import { followDocsScale, initializeDocsEmbed } from "./lib/docsEmbed";
import "./Root";

initializeDocsEmbed();
if (document.documentElement.hasAttribute("data-docs-embed")) followDocsScale();
else startAppScale();

document.getElementById("root")!.replaceChildren(document.createElement("ds1-root"));
