"use client"

export default function ShopPage() {
  return (
    <div className="min-h-screen pt-32 px-6 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-4">
            Boutique de Récompenses
          </h1>
          <p className="text-foreground/60 text-lg">Échangez vos BetCoins durement gagnés contre des cadeaux réels !</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all group">
            <div className="h-40 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform">
              ☕
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold mb-2">Café Premium</h3>
              <p className="text-foreground/60 text-sm mb-6">Un café Starbucks offert par le boss.</p>
              <button className="w-full bg-primary/20 text-primary font-bold py-3 rounded-xl">Acheter pour 500 Pts</button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all group">
            <div className="h-40 bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform">
              🏖️
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold mb-2">Demi-journée OFF</h3>
              <p className="text-foreground/60 text-sm mb-6">Partez plus tôt un vendredi après-midi.</p>
              <button className="w-full bg-primary/20 text-primary font-bold py-3 rounded-xl">Acheter pour 5000 Pts</button>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all group">
            <div className="h-40 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform">
              💻
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold mb-2">Nouveau Clavier</h3>
              <p className="text-foreground/60 text-sm mb-6">Un clavier mécanique de votre choix.</p>
              <button className="w-full bg-primary/20 text-primary font-bold py-3 rounded-xl">Acheter pour 15000 Pts</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
