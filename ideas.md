- Sample app:
  - tiny node express backend app with just a handful (or rather one) endpoint
  - database (e.g. postgres): can I like simulate a managed service here, like by AWS, meaning having the DB not in the kubernetes cluster?
  - DB: I want to have a productive and test DB (running locally of course),
  - Maybe the test db can run as a test container (I would like to explore this concept)
  - I want unit & integration tests as well as e2e tests of the application
  - migrations (with that, I think it would be best to have kind of a tiny ORM setup, like with Spring boot & hibernate)
- CI/CD pipelines
- gitops setup: argocd, kargo, etc.: I want to have an infrastructre repo as well as an app repo
- dockerization of things
- everything should run on a local kubernetes cluster (e.g. kind), target is similarity to a real-world productive environment
- kind of a real-world setup in github (meaning with permissions/access rights etc.)
- docs and everything stays in English
- Exploration of various deployment strategies (for example: blue/green deployment)
- Handling of secrets (SealedSecrets or similar)
- For example, I want to explore these things:
  - what is the flow when deploying and what manual steps are included?
  - what happens if I deploy something that fails tests (~ rollback)
- Goal is to have a good general setup that may be applied to any application
- Tools I want to appear: ArgoCD, Kargo, Helm, Kustomize, SealedSecrets (as far as they don't exlude each other and I also want to know about alternatives)
- I don't want to have everything from the beginning, I rather want you to suggest a good approach to go from minimal to pro setup that allows to learn things step by step
- Always: I'm open to alternative tools (this only is the setup I heard about, any )
- I want my setup to be cloud-ready, meaning that switching from local to e.g. aws is no problem


Prompt: 
Ich will Kenntnisse bezüglich gitops aufbauen und dafür ein beispielhaftes setup erzeugen, welches möglichst generisch ist (bis auf die App) und auf verschiedenste Anwendungsfälle angewendet werden kann. Hier sind meine Notizen dazu. Mach mir einen Schlachtplan, wie ich das am besten angehen könnte. Ich habe alles aufgeschrieben, was mir in dem Zusammenhang eingefallen ist. Wichtig ist mir im Zielbild ein sehr realistisches Setup, den Weg dahin will ich aber Schritt für Schritt gehen. Dahingehend bist du gefragt, mir das sinnvoll aufzubereiten.

Implementiere eine kleine nestjs backend applikation. Benutze typeorm. Implementiere eine Entität "Product" mit ein paar passenden Feldern. Ich will CRUD endpoints für diese Entität. Benutze die library testcontainers um primär ein lokales entwicklungssetup zu haben und sekundär dann später Tests darüber laufen zu lassen. Füge passende skripte hinzu um das setup für einen Entwickler lokal zu starten. Der Entwickler soll dann seine Änderungen an den Endpoints/Logik z.B. mit postman testen können. Füge auch ein paar skripte hinzu, die im wesentlichen curl calls an das backend machen, für das lokale und manuelle testen. Erstmal keine weiteren automatisierten tests. Das backend braucht erstmal keine authentication etc. Mach alles in einen neuen ordner "app".

Some minor changes here...