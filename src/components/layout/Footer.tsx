import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-editorial text-lg font-semibold text-ink">
              Gradiente Lab
            </p>
            <p className="mt-1 max-w-md text-sm text-ink-secondary text-pretty">
              Laboratorio editorial interactivo para comprender Inteligencia Artificial y
              Machine Learning manipulando geometría, datos y parámetros en el navegador.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-secondary">
            <Link href="/#mapa" className="hover:text-ink transition-colors">
              Mapa de Temas
            </Link>
            <Link href="/conceptos" className="hover:text-ink transition-colors">
              Léxico Visual
            </Link>
            <Link href="/tema/descenso-gradiente" className="hover:text-ink transition-colors">
              Gradiente
            </Link>
            <Link href="/tema/regresion-polinomica" className="hover:text-ink transition-colors">
              Regresión
            </Link>
            <Link href="/tema/knn" className="hover:text-ink transition-colors">
              KNN
            </Link>
            <Link href="/tema/svm" className="hover:text-ink transition-colors">
              SVM
            </Link>
            <Link href="/tema/kmeans" className="hover:text-ink transition-colors">
              K-Means
            </Link>
            <Link href="/versus" className="hover:text-ink transition-colors font-medium text-ink">
              Modo Versus
            </Link>
            <Link href="/tema/arboles-decision" className="hover:text-ink transition-colors">
              Árboles
            </Link>
            <Link href="/tema/random-forest" className="hover:text-ink transition-colors">
              Random Forest
            </Link>
            <Link href="/tema/gradient-boosting" className="hover:text-ink transition-colors">
              Boosting
            </Link>
            <Link href="/tema/dbscan" className="hover:text-ink transition-colors">
              DBSCAN
            </Link>
            <Link href="/tema/pca" className="hover:text-ink transition-colors">
              PCA
            </Link>
            <Link href="/tema/mlp" className="hover:text-ink transition-colors">
              MLP
            </Link>
            <Link href="/tema/cnn" className="hover:text-ink transition-colors">
              CNN
            </Link>
            <Link href="/tema/attention-transformers" className="hover:text-ink transition-colors">
              Transformers
            </Link>
            <Link href="/tema/q-learning" className="hover:text-ink transition-colors">
              Q-Learning
            </Link>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Ejecución 100% en el cliente · Sin servidor ni dependencias de GPU.</p>
          <p className="font-mono-tabular">16 laboratorios · Modo Versus · Léxico Visual</p>
        </div>
      </div>
    </footer>
  );
}
