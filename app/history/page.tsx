"use client"

export default function HistoryPage() {
  return (
    <div className="min-h-screen pt-32 px-6 bg-background">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-black mb-8">Mon Historique de Paris</h1>
        
        <div className="bg-card border border-card-border rounded-2xl p-8 text-center">
          <div className="text-5xl mb-4">📝</div>
          <h2 className="text-xl font-bold mb-2">Aucun pari pour l'instant</h2>
          <p className="text-foreground/60">Vous n'avez pas encore utilisé vos points. Allez dans l'onglet "Paris Disponibles" pour commencer !</p>
        </div>
      </div>
    </div>
  )
}
