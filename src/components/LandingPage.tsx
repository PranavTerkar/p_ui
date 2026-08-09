import heroImage from "../assets/hero.png";

type LandingPageProps = {
  onGetStarted: () => void;
  onLogin: () => void;
};

const features = [
  {
    title: "Fast setup",
    description: "Get up and running in minutes with a clean, minimal starting point.",
  },
  {
    title: "Secure by default",
    description: "Authentication is wired up out of the box so you can focus on features.",
  },
  {
    title: "Built to scale",
    description: "A simple architecture that grows with your product.",
  },
];

function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  return (
    <div>
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 py-16 sm:py-24 lg:flex-row">
        <div className="flex-1 text-center lg:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Ship your product faster.
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            A simple starting point for your next idea — sign up in seconds and get straight to
            building.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
            <button
              onClick={onGetStarted}
              className="w-full rounded-md bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 sm:w-auto"
            >
              Get started
            </button>
            <button
              onClick={onLogin}
              className="w-full rounded-md border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 sm:w-auto"
            >
              Log in
            </button>
          </div>
        </div>

        <div className="flex-1">
          <img src={heroImage} alt="" className="mx-auto w-full max-w-md" />
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-8 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border border-gray-100 p-6 shadow-sm">
              <h3 className="text-base font-semibold text-gray-900">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{f.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
