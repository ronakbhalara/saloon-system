import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Check if the path is /admin
  if (pathname === '/admin') {
    // Check for the admin session cookie or localStorage indicator
    const isAdminLoggedIn = request.cookies.get('isAdminLoggedIn')?.value;
    
    // If admin is logged in, redirect to dashboard
    if (isAdminLoggedIn === 'true') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  // Check if the path is /admin/dashboard or other protected admin routes
  if (pathname.startsWith('/admin/dashboard') || pathname.startsWith('/admin/')) {
    // Exclude the login page itself
    if (pathname !== '/admin') {
      const isAdminLoggedIn = request.cookies.get('isAdminLoggedIn')?.value;
      
      // If admin is not logged in, redirect to login
      if (!isAdminLoggedIn || isAdminLoggedIn !== 'true') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*']
};
