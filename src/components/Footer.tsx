import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Instagram, Facebook, Linkedin } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-[#23101B] text-[#FBF7F2] border-t border-[#3B1E2E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F28B6B] rounded-lg">
              <Logo variant="dark" size="lg" />
            </Link>
            <p className="text-sm font-medium text-[#F28B6B] tracking-wide">
              Where every occasion finds its place
            </p>
            <p className="text-sm text-[#DFD5DA] leading-relaxed max-w-sm">
              Curated event venues and optional supporting services across Pakistan.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Occazia.pk on Instagram"
                className="w-9 h-9 rounded-lg border border-[#4B293C] flex items-center justify-center text-[#DFD5DA] hover:text-[#F28B6B] hover:border-[#F28B6B] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Occazia.pk on Facebook"
                className="w-9 h-9 rounded-lg border border-[#4B293C] flex items-center justify-center text-[#DFD5DA] hover:text-[#F28B6B] hover:border-[#F28B6B] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Occazia.pk on LinkedIn"
                className="w-9 h-9 rounded-lg border border-[#4B293C] flex items-center justify-center text-[#DFD5DA] hover:text-[#F28B6B] hover:border-[#F28B6B] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-4 space-y-3.5">
            <h3 className="font-sans text-sm font-semibold tracking-wide text-[#FBF7F2]">Quick Links</h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#DFD5DA]">
              <li>
                <Link to="/explore-services?mode=places" className="hover:text-[#F28B6B] transition-colors">
                  Browse Venues
                </Link>
              </li>
              <li>
                <Link to="/explore-services?mode=services-only" className="hover:text-[#F28B6B] transition-colors">
                  Supporting Services
                </Link>
              </li>
              <li>
                <Link to="/plan-occasion" className="hover:text-[#F28B6B] transition-colors">
                  Plan Your Event
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#F28B6B] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-[#F28B6B] transition-colors">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/become-a-partner" className="hover:text-[#F28B6B] transition-colors">
                  Become a Partner
                </Link>
              </li>
              <li>
                <Link to="/manager" className="hover:text-[#F28B6B] transition-colors">
                  Owner Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-sans text-sm font-semibold tracking-wide text-[#FBF7F2]">Get in Touch</h3>
            <ul className="space-y-3 text-sm text-[#DFD5DA]">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F28B6B] shrink-0" aria-hidden="true" />
                <a href="mailto:Hamsaoccazia@gmail.com" className="hover:text-[#F28B6B] transition-colors">
                  Hamsaoccazia@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F28B6B] shrink-0" aria-hidden="true" />
                <span className="tabular-nums">03048731479</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#3B1E2E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#BFB1B8]">
          <p>© {new Date().getFullYear()} Occazia.pk. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-[#FBF7F2] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#FBF7F2] transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
