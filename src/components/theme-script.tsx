/**
 * Applies the saved theme before the first paint.
 *
 * This has to be a blocking inline script in <head>: any React-driven approach
 * runs after hydration, which means a visible flash of the wrong theme.
 */
const script = `(function(){try{
var s=localStorage.getItem('theme');
var dark=s==='dark'||(s!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
document.documentElement.classList.toggle('dark',dark);
document.documentElement.style.colorScheme=dark?'dark':'light';
}catch(e){document.documentElement.classList.add('dark');}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
