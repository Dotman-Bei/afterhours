import "@fontsource-variable/inter";
import "@fontsource/roboto-mono/400.css";
import "./styles/tokens.css";
import "./styles/base.css";
import { Landing } from "./landing/Landing";
import { mount } from "./mount";

/** Entry of `/` (`index.html`): the landing page. */
mount(<Landing />);
