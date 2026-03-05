const logoCarps = new URL('../../assets/logo-carps.PNG', import.meta.url).href;

export default function Header() {
  return (
    <header className="app-header">
      <img src={logoCarps} alt="Logo CARPS" className="header-logo" />
    </header>
  );
}
