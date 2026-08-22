/* Style direction: Archivo Op-art — dark editorial zine, off-white paper, acid-lime markers, asymmetrical feed. */
import { Route, Switch } from "wouter";
import { ThemeProvider } from "./contexts/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./pages/Home";
import Listening from "./pages/Listening";
import Media from "./pages/Media";
import Status from "./pages/Status";
import NotFound from "./pages/NotFound";
import Redes from "./pages/Redes";
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/ruitzolistening" component={Listening} />
      <Route path="/media" component={Media} />
      <Route path="/estado" component={Status} />
      <Route path="/redes" component={Redes} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <Router />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
