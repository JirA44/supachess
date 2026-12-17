# Coach IA local SupaChess

## Pourquoi

Le coach IA local fournit des commentaires pédagogiques en français pendant la partie et le bilan de partie. Il évite de coupler la version publiée à un service distant obligatoire : le site reste utilisable avec le coach local, et OpenRouter n'est utilisé que lorsque sa configuration et sa clé sont présentes.

## Utilisation

- `serve.bat` démarre le site statique sur `http://localhost:8777` et, uniquement si le port 8778 est libre, le coach caché sur `http://127.0.0.1:8778`.
- `GET /health` indique le mode actif, le modèle OpenRouter, la source de configuration et le fallback Ollama.
- `POST /coach` accepte `fen`, `played_move` et `candidates`, puis renvoie `comments` et `source`.
- `POST /review` accepte les coups analysés d'une partie et renvoie un bilan pédagogique.

## Configuration

La configuration OpenRouter est recherchée dans cet ordre :

1. le chemin explicite de `SUPA_COACH_MODELS_CONFIG` ;
2. `D:\Temp\mammouth\config\models_config.json` ;
3. `D:\Code\supa\models_config.json` ;
4. `models_config.json` placé à côté du serveur.

Si aucun fichier n'existe, le serveur crée une configuration minimale dans `D:\Temp\mammouth\config\models_config.json` avec un identifiant de modèle `:free` vérifié. Cette configuration ne contient jamais la clé API.

La clé reste dans la variable `OPENROUTER_API_KEY`, ou dans `D:\Code\supa\.env` hors Git. Le fallback Ollama peut être fixé avec `SUPA_COACH_OLLAMA_MODEL`; par défaut, le serveur utilise `qwen3.5:4b` et vérifie les modèles installés en arrière-plan.

## Logs et anti-spam

- Les messages de configuration, de routage et d'accès HTTP sont regroupés par état et affichés au maximum une fois toutes les 10 minutes sur la console.
- Les erreurs répétées restent dans `D:\Temp\mammouth\logs\supa-coach-errors.log`, avec rotation à 1 Mo et deux fichiers de sauvegarde.
- L'état de throttling est conservé dans `D:\Temp\mammouth\logs\supa-coach-state.json`.
- Une déconnexion HTTP du client est enregistrée sans traceback serveur.

## Vérification

```bash
python -m unittest discover -s tests -p "test_supa_coach_server.py" -v
python -m ruff check supa_coach_server.py tests/test_supa_coach_server.py
python -m ruff format --check supa_coach_server.py tests/test_supa_coach_server.py
```

## Limites

- Le mode OpenRouter dépend de la disponibilité réseau, du quota gratuit et du modèle choisi.
- Le fallback Ollama dépend du service local et du modèle installé.
- Le cache mémoire des positions n'est pas persistant et n'est pas partagé entre processus.
- Les commentaires sont des suggestions pédagogiques, pas une preuve d'analyse Stockfish ni une garantie de qualité.
