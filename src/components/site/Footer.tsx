export function Footer() {
  return (
    <footer className="w-full bg-home-navy">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-7 text-sm text-white sm:flex-row sm:px-6 lg:px-10">
        <p>منصة مكافآتي للتسويق بالعمولة، جميع الحقوق محفوظة.</p>
        <a
          href="https://www.mukafaty.com"
          className="font-bold text-white underline-offset-4 transition-opacity duration-200 hover:underline hover:opacity-90"
          dir="ltr"
        >
          www.mukafaty.com
        </a>
      </div>
    </footer>
  );
}
