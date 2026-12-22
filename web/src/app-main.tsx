import "@fontsource-variable/inter";
import "@fontsource/roboto-mono/400.css";
import "./styles/tokens.css";
import "./styles/base.css";
import { App } from "./App";
import { mount } from "./mount";

/** Entry of `/app/` (`app/index.html`): the exit window. */
mount(<App />);
