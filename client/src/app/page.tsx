'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/shared/Navbar';
import { useBookingStore } from '@/store/useBookingStore';
import { ShieldCheck, UserCheck, CreditCard, Tag, Clock, Navigation, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Logo } from '@/components/brand/Logo';
import { Reveal, RevealGroup, RevealItem } from '@/components/motion/Reveal';


export default function LandingPage() {
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const { setLocations } = useBookingStore();
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      question: "How do I book a safari?",
      answer: "Booking a safari is simple. Enter your pickup and destination locations on the home page, click 'Search safari', and choose the ride type that fits your needs."
    },
    {
      question: "What ride types are available?",
      answer: "We offer three distinct ride categories: safari Go for affordable everyday travel, safari XL for larger groups of up to 6 people, and safari Premier for a premium, high-end experience."
    },
    {
      question: "How do I pay for my ride?",
      answer: "You can pay seamlessly using your safari Wallet. You can top up your wallet balance using Credit/Debit cards or UPI during the checkout process."
    },
    {
      question: "Is safari available in my city?",
      answer: "safari is currently operating in Bangalore. We are rapidly expanding our services to other major cities across the country. Stay tuned for updates!"
    }
  ];

  const handleSeePrice = () => {
    if (pickup && destination) {
      setLocations(pickup, destination);
    }
    router.push('/book');
  };

  return (
    <div className="min-h-screen bg-white font-sans text-black antialiased">
      <Navbar />

      <main className="pt-[80px]">
        {/* SUB-NAVBAR */}
        {/* <div className="hidden md:flex items-center justify-between h-[64px] border-b border-zinc-200">
          <div className="max-w-[1740px] w-full mx-auto px-6 lg:px-16 flex items-center justify-between">
            <h2 className="text-[28px] font-bold">Ride</h2>
            <div className="flex items-center gap-6 text-[16px] font-medium text-zinc-600">
              <Link href="#" className="hover:text-black">Request a ride</Link>
              <Link href="#" className="hover:text-black">Reserve a ride</Link>
              <Link href="#" className="hover:text-black">See prices</Link>
              <Link href="#" className="hover:text-black">Explore ride options</Link>
              <Link href="#" className="hover:text-black">Airport rides</Link>
            </div>
          </div>
        </div> */}

        {/* ------------------------------------------------------------ */}
        {/* HERO SECTION                                                  */}
        {/* ------------------------------------------------------------ */}
        <section className="pt-[64px] pb-[80px]">
          <div className="max-w-[1300px] mx-auto px-6 lg:px-16 grid lg:grid-cols-2 gap-[64px]">

            {/* Left Content */}
            <div className="flex flex-col">
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-6 text-[16px] font-medium text-black">

                </div>

                <h1 className="text-[30px] md:text-[62px] leading-[1.1] font-[500] tracking-[-0.02em] mb-6 animate-fade-up">
                  Request a ride for now or later
                </h1>

                <div className="flex items-start gap-3 mb-8 text-[16px] text-zinc-600 animate-fade-up [animation-delay:90ms]">
                  <Tag className="w-[20px] h-[20px] text-green-700 mt-0.5 shrink-0" fill="currentColor" />
                  <div className="leading-[1.5]">
                    <span className="text-black font-medium">Special offers available for new riders</span>

                  </div>
                </div>

                <button className="flex items-center gap-2 px-5 py-2.5 bg-zinc-100 hover:bg-zinc-200 rounded-full text-[16px] font-bold transition-colors mb-8 animate-fade-up [animation-delay:180ms]">
                  <Clock className="w-5 h-5" />
                  Pickup now
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
                </button>

                {/* Ride Request Card */}
                <div className="max-w-[480px] animate-fade-up [animation-delay:270ms]">
                  <div className="flex">
                    {/* Left Icon Column */}
                    <div className="w-[32px] flex flex-col items-center pt-[18px] pb-[18px] mr-3">
                      <span className="relative flex w-[8px] h-[8px] shrink-0">
                        <span className="absolute inset-0 rounded-full bg-emerald-500 animate-pulse-ring" />
                        <span className="relative w-[8px] h-[8px] bg-black rounded-full" />
                      </span>
                      <div className="w-[1px] bg-black flex-1 my-1 origin-top animate-grow-y [animation-delay:600ms]" />
                      <div className="w-[8px] h-[8px] bg-black shrink-0 animate-fade-in [animation-delay:1100ms]" />
                    </div>

                    {/* Input Column */}
                    <div className="flex-1 space-y-[8px]">
                      <div className="bg-zinc-100 rounded-[8px] h-[66px] flex items-center px-4 hover:bg-zinc-200 transition-colors">
                        <input
                          type="text"
                          placeholder="Pickup location"
                          value={pickup}
                          onChange={(e) => setPickup(e.target.value)}
                          className="w-full bg-transparent text-[18px] outline-none text-black placeholder:text-zinc-600 font-medium"
                        />
                        <button className="ml-2">
                          <Navigation className="w-5 h-5 text-black hover:opacity-70" />
                        </button>
                      </div>
                      <div className="bg-zinc-100 rounded-[8px] h-[56px] flex items-center px-4 hover:bg-zinc-200 transition-colors">
                        <input
                          type="text"
                          placeholder="Dropoff location"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          className="w-full bg-transparent text-[18px] outline-none text-black placeholder:text-zinc-600 font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={handleSeePrice}
                      className="h-[56px] px-8 bg-black hover:bg-zinc-800 hover:-translate-y-0.5 hover:shadow-uber-hover active:translate-y-0 active:scale-[0.98] text-white text-[18px] font-bold rounded-[8px] transition-all duration-200 ml-[44px]"
                    >
                      See prices
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content */}
            <div className="w-full h-full flex items-start justify-end">
              <div className="w-full max-w-[760px] aspect-square rounded-[16px] overflow-hidden animate-fade-in [animation-delay:150ms]">
                <img
                  src="/images/hero_professional_corporate.png"
                  alt="safari Ride"
                  className="w-full h-full object-cover object-center animate-scale-in [animation-delay:150ms]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ */}
        {/* FEATURES SECTION                                              */}
        {/* ------------------------------------------------------------ */}
        <section className="py-[80px] bg-white border-t border-zinc-200">
          <div className="max-w-[1300px] mx-auto px-6 lg:px-16">
            <Reveal>
              <h2 className="text-[40px] md:text-[48px] font-bold tracking-tight mb-[48px]">Focused on safety, wherever you go</h2>
            </Reveal>

            <RevealGroup className="grid md:grid-cols-2 lg:grid-cols-3 gap-[32px]">
              <RevealItem className="group space-y-[16px]">
                <ShieldCheck className="w-[36px] h-[36px] text-black transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110" />
                <h3 className="text-[24px] font-bold">Your safety is our priority</h3>
                <p className="text-[18px] text-zinc-600 leading-[1.5]">
                  With every safety feature and every standard in our Community Guidelines, we’re committed to helping to create a safe environment for our users.
                </p>
                <Link href="#" className="inline-block mt-[8px] text-[18px] font-medium text-black underline hover:text-zinc-600">
                  Read about our Community Guidelines
                </Link>
              </RevealItem>

              <RevealItem className="group space-y-[16px]">
                <UserCheck className="w-[36px] h-[36px] text-black transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110" />
                <h3 className="text-[24px] font-bold">We set the standard</h3>
                <p className="text-[18px] text-zinc-600 leading-[1.5]">
                  Every rider and driver must agree to our Community Guidelines. We hold everyone accountable for their behavior.
                </p>
                <Link href="#" className="inline-block mt-[8px] text-[18px] font-medium text-black underline hover:text-zinc-600">
                  See all safety features
                </Link>
              </RevealItem>

              <RevealItem className="group space-y-[16px]">
                <CreditCard className="w-[36px] h-[36px] text-black transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110" />
                <h3 className="text-[24px] font-bold">Cashless payments</h3>
                <p className="text-[18px] text-zinc-600 leading-[1.5]">
                  Pay securely with your saved cards or wallet. No need to carry cash or worry about exact change.
                </p>
                <Link href="#" className="inline-block mt-[8px] text-[18px] font-medium text-black underline hover:text-zinc-600">
                  Add a payment method
                </Link>
              </RevealItem>
            </RevealGroup>
          </div>
        </section>

        {/* ------------------------------------------------------------ */}
        {/* FLEET SECTION                                                 */}
        {/* ------------------------------------------------------------ */}
        <section className="py-[80px] bg-zinc-100">
          <div className="max-w-[1300px] mx-auto px-6 lg:px-16">
            <Reveal>
              <h2 className="text-[40px] md:text-[48px] font-bold tracking-tight mb-[48px]">Ride with safari</h2>
            </Reveal>

            <RevealGroup className="grid md:grid-cols-3 gap-[24px]">
              {[
                { name: 'safari Go', desc: 'Affordable everyday rides', img: '/images/safari_go_car.png' },
                { name: 'safari XL', desc: 'Comfortable rides for groups up to 6', img: '/images/safari_xl_suv.png' },
                { name: 'safari Premier', desc: 'Premium rides in luxury cars', img: '/images/safari_premier_luxury.png' },
              ].map((car) => (
                <RevealItem
                  key={car.name}
                  className="group bg-white flex flex-col justify-between cursor-pointer hover:-translate-y-1 hover:shadow-uber-hover transition-[transform,box-shadow] duration-300 overflow-hidden rounded-[12px]"
                >
                  <div className="p-[28px]">
                    <h3 className="text-[28px] font-bold">{car.name}</h3>
                    <p className="text-[18px] text-zinc-600 mt-[8px]">{car.desc}</p>
                  </div>
                  <div className="w-full h-[220px] mt-auto overflow-hidden">
                    <img src={car.img} alt={car.name} className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
        {/* FAQ SECTION                                                  */}
        {/* ------------------------------------------------------------ */}
        <section className="py-[100px] bg-white">
          <div className="max-w-[1000px] mx-auto px-6">
            <Reveal>
              <h2 className="text-[40px] md:text-[48px] font-bold tracking-tight mb-[48px] text-center">Frequently Asked Questions</h2>
            </Reveal>

            <RevealGroup className="space-y-4">
              {faqs.map((faq, index) => (
                <RevealItem
                  key={index}
                  className="border-b border-zinc-200 pb-4"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    aria-expanded={openFaq === index}
                    className="w-full flex items-center justify-between py-4 text-left hover:text-zinc-600 transition-colors group"
                  >
                    <span className="text-[20px] md:text-[24px] font-medium tracking-tight">
                      {faq.question}
                    </span>
                    <Plus
                      className={`w-6 h-6 transition-transform duration-300 ${openFaq === index ? 'rotate-45' : ''}`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {openFaq === index && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="text-[18px] text-zinc-600 leading-relaxed pb-4">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------ */}
      {/* FOOTER                                                        */}
      {/* ------------------------------------------------------------ */}
      <footer className="bg-black text-white pt-[80px] pb-[48px]">
        <div className="max-w-[1300px] mx-auto px-6 lg:px-16">
          <div className="mb-[64px]">
            <Link href="/" aria-label="Safari home" className="inline-flex">
              <Logo tone="light" size={36} textSize={30} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[48px] mb-[80px]">
            <div className="space-y-[24px]">
              <h4 className="font-medium text-[20px] text-white">Company</h4>
              <ul className="space-y-[16px] text-[16px] font-normal text-zinc-300">
                <li><Link href="#" className="hover:text-white transition-colors">About us</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Our offerings</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Newsroom</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Investors</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
              </ul>
            </div>

            <div className="space-y-[24px]">
              <h4 className="font-medium text-[20px] text-white">Products</h4>
              <ul className="space-y-[16px] text-[16px] font-normal text-zinc-300">
                <li><Link href="#" className="hover:text-white transition-colors">Ride</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Drive</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Deliver</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Eat</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">safari for Business</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">safari Freight</Link></li>
              </ul>
            </div>

            <div className="space-y-[24px]">
              <h4 className="font-medium text-[20px] text-white">Global citizenship</h4>
              <ul className="space-y-[16px] text-[16px] font-normal text-zinc-300">
                <li><Link href="#" className="hover:text-white transition-colors">Safety</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Diversity and Inclusion</Link></li>
              </ul>
            </div>

            <div className="space-y-[24px]">
              <h4 className="font-medium text-[20px] text-white">Travel</h4>
              <ul className="space-y-[16px] text-[16px] font-normal text-zinc-300">
                <li><Link href="#" className="hover:text-white transition-colors">Reserve</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Airports</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Cities</Link></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center pt-[32px] border-t border-zinc-800 gap-[24px]">
            <p className="text-[16px] font-normal text-zinc-400">© 2026 safari Technologies Inc.</p>
            <div className="flex flex-wrap gap-[32px] text-[16px] font-normal text-zinc-400">
              <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-white transition-colors">Accessibility</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
