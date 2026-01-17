import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = ({ children, isLanding = false }) => {
  return (
    <div className={`min-h-screen bg-background flex flex-col`}>
      <Navbar isLanding={isLanding} />
      <main className={`flex-1 ${isLanding ? '' : 'py-8'}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;