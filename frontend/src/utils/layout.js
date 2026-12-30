const focusPages = ["/settings", "/verify-email"];

// these pages need no navigation beside them, so it stays behind the menu button
const isFocusPage = (pathname) => focusPages.includes(pathname);

export { isFocusPage };
