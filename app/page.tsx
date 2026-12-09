import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-900 text-white">
      <h1 className="text-5xl font-bold mb-4">🚀 DevHub Next</h1>
      <p className="text-xl text-gray-400">
        Your Entire Development World in One Place.
      </p>
      
      {/* Le bouton devient un vrai lien vers /login */}
      <Link 
        href="/login"
        className="mt-8 px-6 py-3 bg-indigo-600 rounded-lg text-white font-semibold hover:bg-indigo-700 transition-colors"
      >
        Commencer l'aventure
      </Link>
    </main>
  );
}