# Projeto Treina Mais

## Resumo do aplicativo/site

Inspirado em aplicativos como Gymrats, Hevy e Fitfolio, o Treina Mais busca ser um aplicativo para anotar os treinos dos mais diversos tipos de atividades físicas: academia, corrida, artes marciais. Os usuários vão poder anotar suas cargas/métricas de treino para, a cada treino, irem evoluindo. Além disso, os usuários serão capazes de postar a foto do treino; a cada foto postada gera uma sequência de treino, por exemplo, 7 dias, 15 dias, 30 dias, etc.

### Funcionalidades iniciais

- CRUD básico: criar treino, exibir treinos passados, atualizar treinos, excluir treinos.
- O indivíduo vai poder adicionar um vídeo da execução do exercício (aqui pensei em utilizar algum site que possua alguma API para adicionar informações de como executar o exercício ou alguma informação do site. Achei essa API: https://api-ninjas.com/api/exercises#allexercises-endpoint, porém só devolve textos, já a Wger API pode ser capaz de devolver vídeos de execução. Gostaria da opinião do Professor).
- O usuário poderá criar um gráfico de evolução de seu peso, além da sua evolução nos parâmetros de cada exercício. Por exemplo, evolução de carga do Supino Inclinado de 12,5 kg para 20 kg, e será apresentado um gráfico de evolução. Caso o treino não seja de musculação, por exemplo, esportes aeróbicos ou treinos funcionais, o usuário deve detalhar qual parâmetro é utilizado como "Carga". Porém esse tipo de treino ainda não tem uma ideia de como implementar um gráfico de evolução.

### Avaliação 1

1. Quais tabelas você definiu inicialmente?

   Duas tabelas: Treino e Usuario. Usuario pode deter vários treinos, porém cada treino só existe para um usuário. Usei as tabelas em conjunto com o Prisma ORM; caso o professor tenha alguma indicação de material para estudar Prisma, agradeço. Ou uma sugestão para usar somente banco de dados, por exemplo PostgreSQL.

2. Você utilizou migrations? Se sim, quantas migrations? Descreva em uma frase o que cada uma faz.

   Uma migration, que cria as duas tabelas.

3. Qual o caminho do arquivo que gera a seed do seu banco?

   `prisma/seed.ts`

4. Quais os endpoints que você irá implementar inicialmente? Cada endpoint deve ser um método e um path. Explique em um parágrafo por que você resolveu priorizar a implementação desses endpoints.

   Ainda não pensei direito na criação dos endpoints totalmente, somente fiz um teste com o método GET, onde eu posso obter todos os usuários e treinos.

5. Você está usando algum framework para escrever os endpoints da sua API? Se sim, qual?

   Irei usar Express.js.

## O que tem no projeto

- `src/` — API em Express + TypeScript + Prisma (usuários, treinos, suplementos e avaliações).
- `web/` — versão web que já existia, usada como referência de layout.
- `mobile/` — app em React Native com Expo.
- `prisma/` — schema, migrations e seed do banco.
- `iniciar-tudo.bat` — sobe banco local, API e Expo em três janelas.
- `abrir-banco.bat` — abre o Prisma Studio para ver as tabelas.
- `liberar-firewall.bat` — libera as portas 3000 e 8081, se o celular não conectar.

## Como rodar

1. Celular e PC na mesma rede Wi-Fi, com o **Expo Go** instalado no celular.
2. Na pasta do projeto, dê dois cliques em `iniciar-tudo.bat`. Vão abrir as janelas **Treina DB**, **Treina API** e a do **Expo**; deixe as três abertas.
3. Escaneie o QR Code da janela do Expo com o Expo Go (Android) ou com a câmera (iPhone).
4. No app, o campo **Servidor da API** já vem preenchido com o IP do PC (ex.: `http://10.0.0.130:3000`). Toque em **Testar conexão**; se o IP tiver mudado, rode `ipconfig` no PC e ajuste o campo.
5. Entre com uma das contas do seed ou crie uma conta nova:
   - `carlos@email.com` / `carlos123`
   - `ana@email.com` / `ana123`

Se o celular não conectar, confira se está no mesmo Wi-Fi, execute `liberar-firewall.bat` como administrador e tente de novo. Em último caso, use o roteamento USB do celular ou o hotspot do celular com o PC.

Para ver os dados, dê dois cliques em `abrir-banco.bat` e acesse `http://localhost:5555` (Prisma Studio).

Se o PC reiniciar, rode `iniciar-tudo.bat` de novo; ele sobe o banco local (`prisma dev`), a API na porta 3000 e o Expo na 8081. O `.env` aponta para `postgres://postgres:postgres@localhost:51217/treina_mais?sslmode=disable`.

No PowerShell deste PC, use `npm.cmd` e `npx.cmd` no lugar de `npm` e `npx`.

Se precisar de um APK instalável, rode `cd mobile` e depois `npx eas-cli build -p android --profile preview` (o perfil `preview` está em `mobile/eas.json`).

## Organização do app (`mobile/`)

- `App.tsx` — login, sessão e navegação entre as abas (o Perfil fica no menu de baixo).
- `src/screens/` — uma tela por arquivo: `LoginScreen`, `HomeScreen`, `TreinosScreen`, `SuplementosScreen`, `AvaliacoesScreen` e `ProfileScreen`.
- `src/components/` — `Avatar`, `TabBar` e `MetaChip`.
- `src/ui.tsx` — componentes usados em várias telas (botão, campo, cartão, banner, bottom sheet etc.).
- `src/api.ts` — chamadas HTTP e token JWT.
- `src/storage.ts` — guarda token, usuário e URL da API no SecureStore.
- `src/theme.ts`, `src/types.ts`, `src/utils.ts` — cores, tipos e funções auxiliares.
