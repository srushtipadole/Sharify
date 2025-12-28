import React, { useState, useEffect } from "react";
import { Shirt, BookOpen, UtensilsCrossed } from "lucide-react";
import { useNavigate } from "react-router-dom";
import foodImg from "../assets/slide.jpg";
import clothesImg from "../assets/slide1.jpg";
import booksImg from "../assets/slide2.jpg";

const images = [
  {
    thumb: clothesImg,
    full: clothesImg,
    caption: "Together, we can reduce waste and spread kindness.",
  },
  {
    thumb: foodImg,
    full: foodImg,
    caption: "Every meal shared is a story of hope.",
  },
  {
    thumb: booksImg,
    full: booksImg,
    caption: "Donate Food • Clothes • Books • Love 💚",
  },
];

export default function Home() {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();

  // Auto slide every 4s
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
      setLoaded(false);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Preload full-size images
  useEffect(() => {
    images.forEach((img) => {
      const preload = new Image();
      preload.src = img.full;
    });
  }, []);

  const active = images[current];

  return (
    <div className="w-full overflow-x-hidden">
      {/* 🌿 Hero Section */}
      <div className="relative w-full h-[60vh] md:h-[80vh] overflow-hidden rounded-3xl shadow-lg bg-gray-200 ">
        {/* Shimmer Placeholder */}
        {!loaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
        )}

        {/* Low-quality preview */}
        <img
          src={active.thumb}
          alt="preview"
          className="absolute inset-0 w-full h-full object-cover blur-md"
        />

        {/* Full-quality fade-in */}
        <img
          src={active.full}
          alt="slide"
          loading="eager"
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Overlay text */}
        <div className="absolute inset-0 bg-black/50 flex flex-col justify-center items-center text-center text-white px-4 py-72">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold drop-shadow-lg leading-snug">
            Share What You Can
          </h1>
          <p className="mt-4 text-base sm:text-lg md:text-xl max-w-2xl font-medium drop-shadow-md px-3">
            {active.caption}
          </p>
          <button
            onClick={() => navigate("/login")}
            className="mt-6 bg-green-600 hover:bg-green-700 text-white px-6 py-2 sm:py-3 rounded-full font-semibold shadow-md transition text-sm sm:text-base"
          >
            Get Started
          </button>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-4 sm:bottom-6 flex justify-center w-full space-x-2">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setCurrent(i);
                setLoaded(false);
              }}
              className={`w-2 sm:w-3 h-2 sm:h-3 rounded-full transition-all duration-300 ${
                i === current ? "bg-green-500 w-4 sm:w-6" : "bg-white/70 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 💚 About Section */}
      <section className="py-12 md:py-16 bg-green-50 text-center px-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-green-700">
          About Us
        </h2>
        <p className="mt-6 max-w-3xl mx-auto text-gray-700 text-base sm:text-lg leading-relaxed px-2">
          Shareify is a community-driven platform connecting donors, NGOs, volunteers,
          and receivers to share surplus food, clothes, and essentials. Our mission is
          to reduce waste and spread kindness.
        </p>
      </section>

      {/* 🛠️ Work Section */}
      <section className="py-12 md:py-16 bg-white">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-green-700 mb-8">
          Our Work
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto px-4 sm:px-6">
          {[
            {
              icon: <UtensilsCrossed className="mx-auto text-green-600 w-10 h-10 sm:w-12 sm:h-12 mb-3" />,
              title: "Food Donation",
              desc: "Delivering surplus meals from restaurants and events to those in need. Every meal shared counts.",
            },
            {
              icon: <Shirt className="mx-auto text-green-600 w-10 h-10 sm:w-12 sm:h-12 mb-3" />,
              title: "Clothes Donation",
              desc: "Giving new life to clothes and keeping people warm through community-driven campaigns.",
            },
            {
              icon: <BookOpen className="mx-auto text-green-600 w-10 h-10 sm:w-12 sm:h-12 mb-3" />,
              title: "Book Sharing",
              desc: "Connecting students and donors to spread education by sharing books and study materials.",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="p-5 sm:p-6 rounded-2xl shadow-md hover:shadow-lg bg-green-50 hover:bg-green-100 transition"
            >
              {item.icon}
              <h3 className="text-lg sm:text-xl font-semibold text-green-700 mb-2">
                {item.title}
              </h3>
              <p className="text-gray-600 text-sm sm:text-base">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 🌎 Impact Section */}
      <section className="bg-green-600 text-white py-12 sm:py-14 px-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
          Our Impact
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center max-w-5xl mx-auto">
          <div>
            <h3 className="text-3xl sm:text-4xl font-bold">1,200+</h3>
            <p className="text-base sm:text-lg mt-2">Meals Donated</p>
          </div>
          <div>
            <h3 className="text-3xl sm:text-4xl font-bold">800+</h3>
            <p className="text-base sm:text-lg mt-2">Clothes Shared</p>
          </div>
          <div>
            <h3 className="text-3xl sm:text-4xl font-bold">500+</h3>
            <p className="text-base sm:text-lg mt-2">Books Distributed</p>
          </div>
        </div>
      </section>

      {/* 🌿 Footer */}
      <footer className="py-6 sm:py-8 bg-green-800 text-white text-center text-sm sm:text-base px-3">
        <p>© 2025 Shareify • Built with 💚 to reduce waste and share kindness.</p>
      </footer>
    </div>
  );
}
