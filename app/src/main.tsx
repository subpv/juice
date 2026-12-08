import '@jofr/capacitor-media-session';
import { render } from 'preact';
import { App } from './App';
import { installCrashReporter } from './crash';
import './styles.css';
installCrashReporter();
render(<App />, document.getElementById('app')!);
