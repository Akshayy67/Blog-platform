import React from 'react';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(1200px_600px_at_10%_-10%,rgba(236,72,153,0.18),transparent),radial-gradient(1000px_500px_at_90%_10%,rgba(6,182,212,0.18),transparent),#0b1220]">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
