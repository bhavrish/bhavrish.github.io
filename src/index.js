import React from "react";
import ReactDOM from "react-dom";
import "./index.css";
import App from "./App";
import * as serviceWorker from "./serviceWorker";

ReactDOM.render(<App />, document.getElementById("root"));

// The old site may have registered a service worker; unregister so visitors get the new site.
serviceWorker.unregister();
