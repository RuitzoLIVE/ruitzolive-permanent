/* Style direction: Archivo Op-art — dark editorial zine, off-white paper, acid-lime markers, asymmetrical feed. */
import React from "react";
import { Route, Switch } from "wouter";
import { ThemeProvider } from "./contexts/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./pages/Home";
import Listening from "./pages/Listening";
import Media from "./pages/Media";
import Status from "./pages/Status";
import NotFound from "./pages/NotFound";
import Redes from "./pages/Redes";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Login from "./pages/Login";
import Account from "./pages/Account";
import PlaylistByRuitzoMusic from "./pages/PlaylistByRuitzoMusic";
import AboutRuitzo from "./pages/AboutRuitzo";
import Blog from "./pages/Blog";
import Community from "./pages/Community";
import UserProfile from "./pages/UserProfile";
import Reports from "./pages/Reports";
import Notifications from "./pages/Notifications";
import MobileHomeBackButton from "./components/MobileHomeBackButton";
export function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/acercaderuitzo" component={AboutRuitzo} />
      <Route path="/blog" component={Blog} />
      <Route path="/comunidad" component={Community} />
      <Route path="/user/:handle" component={UserProfile} />
      <Route path="/reportes" component={Reports} />
      <Route path="/notificaciones" component={Notifications} />
      <Route path="/ruitzolistening" component={Listening} />
      <Route path="/playlistbyruitzomusic" component={PlaylistByRuitzoMusic} />
      <Route path="/media" component={Media} />
      <Route path="/estado" component={Status} />
      <Route path="/redes" component={Redes} />
      <Route path="/terminos-de-servicio" component={TermsOfService} />
      <Route path="/politica-de-Privacidad" component={PrivacyPolicy} />
      <Route path="/politica-de-privacidad" component={PrivacyPolicy} />
      <Route path="/login" component={Login} />
      <Route path="/cuenta" component={Account} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <MobileHomeBackButton />
        <Router />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
