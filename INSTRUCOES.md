# Como rodar o Treina Mais em outro computador

Este guia é para quem vai executar o projeto pela primeira vez no computador da apresentação. São **3 terminais** abertos ao mesmo tempo na pasta raiz do projeto (a pasta que tem `package.json`, `schema.prisma`, `src` e `mobile`).

> Dica para abrir o terminal já na pasta certa: no Explorador de Arquivos, entre na pasta do projeto, clique na barra de endereço, digite `powershell` e tecle Enter. No VS Code: menu **Terminal > Novo Terminal**.

## 1. O que você precisa ter

- **Node.js 22 LTS (versão 22.13 ou mais nova) ou 24 LTS** — baixe o instalador em <https://nodejs.org> e instale com as opções padrão. Depois, em um terminal novo, confira:
  ```powershell
  node -v
  npm -v
  ```
- **Expo Go** instalado e atualizado no celular (Play Store no Android, App Store no iPhone).
- **Celular e PC na mesma rede Wi-Fi** (ou no hotspot do celular, veja a seção 6).
- **Internet no PC** apenas na primeira vez (para instalar os pacotes). Na apresentação, o essencial é celular e PC conectados na mesma rede.
- **A pasta inteira do projeto**, copiada ou baixada.
- O arquivo **`.env`** na raiz do projeto (veja a seção 2).

Todos os comandos abaixo usam `npm.cmd` e `npx.cmd`, que funcionam no **PowerShell**. Se você usar o **CMD** (Prompt de Comando), pode digitar só `npm` e `npx` (sem `.cmd`).

## 2. Arquivo `.env` (configuração)

O `.env` guarda a conexão do banco e o segredo do login. Ele é ignorado pelo Git, então **se o projeto veio do GitHub, crie o arquivo manualmente**.

Na pasta raiz do projeto, crie um arquivo chamado exatamente `.env` (sem `.txt` no final) com este conteúdo:

```env
DATABASE_URL="postgres://postgres:postgres@localhost:51217/treina_mais?sslmode=disable"
JWT_SECRET="treina-mais-dev-secret-7f3a9c1e"
PORT=3000
```

No PowerShell você pode criá-lo assim:

```powershell
notepad .env
```

(cole o conteúdo, salve e feche). Se o projeto foi copiado por pendrive/zip já com o `.env`, apenas confira se ele está aí.

## 3. Configuração inicial (só na primeira vez neste computador)

Faça esta parte **com internet** e antes da apresentação. Abra os 3 terminais na raiz do projeto.

### Terminal 1 — instalar as dependências

```powershell
npm.cmd install
cd mobile
npm.cmd install
cd ..
```

Pode demorar alguns minutos. Avisos são normais; só pare se aparecer `ERR!` no final.

### Terminal 2 — banco de dados local

```powershell
npx.cmd prisma dev --name treina --db-port 51217 --shadow-db-port 51218
```

- Na primeira execução ele baixa alguns componentes e cria o banco local do Prisma em `localhost:51217`. Pode demorar um pouco.
- Espere aparecer a mensagem indicando que o servidor **treina** está rodando.
- **Deixe esta janela aberta** durante o uso do projeto.
- Se der erro dizendo que o servidor `treina` já existe, use `npx.cmd prisma dev start treina`.

### Terminal 3 — criar o banco `treina_mais`, as tabelas e as contas de demonstração

Com o Terminal 2 rodando, execute no Terminal 3 (os comandos abaixo são para **PowerShell**):

```powershell
$env:DATABASE_URL='postgres://postgres:postgres@localhost:51217/template1?sslmode=disable'
'CREATE DATABASE "treina_mais";' | npx.cmd prisma db execute --stdin
Remove-Item Env:DATABASE_URL

npx.cmd prisma migrate deploy
npx.cmd prisma db seed
```

O que cada parte faz:

1. Cria o banco `treina_mais` dentro do banco local do Prisma. Se aparecer erro dizendo que o banco já existe, ignore.
2. `prisma migrate deploy` cria as tabelas.
3. `prisma db seed` cria as contas de demonstração:
   - `carlos@email.com` / `carlos123`
   - `ana@email.com` / `ana123`

> **Atenção:** `prisma db seed` apaga treinos e usuários e recria só as duas contas acima. Não rode esse comando de novo durante a apresentação se já tiver criado dados.

Se você usar **CMD** no Terminal 3, os mesmos passos são:

```bat
set DATABASE_URL=postgres://postgres:postgres@localhost:51217/template1?sslmode=disable
echo CREATE DATABASE "treina_mais"; | npx prisma db execute --stdin
set DATABASE_URL=
npx prisma migrate deploy
npx prisma db seed
```

Pronto: o computador está configurado. Você pode fechar os terminais e, na hora da apresentação, seguir só a seção 4.

## 4. Rodar o projeto (todo dia e na apresentação)

Abra os 3 terminais na raiz do projeto. **Comece sempre pelo banco.**

### Terminal 1 — banco de dados

```powershell
npx.cmd prisma dev start treina
```

- Deixe aberto. Se aparecer que o servidor já está rodando (`already running`), é porque já está tudo certo: pode fechar a janela ou deixar aberta.
- Para conferir se está no ar: `npx.cmd prisma dev ls` deve mostrar `treina running`.

### Terminal 2 — API, site web e registro das requisições

```powershell
npm.cmd run dev
```

- Espere aparecer `Servidor rodando em http://localhost:3000`.
- **Deixe aberto.** É esta janela que mostra as requisições sendo feitas, por exemplo:
  ```text
  [REQUISIÇÃO CHEGOU] Método: GET | URL: /api/treinos/...
  ```
- **Site web:** abra no navegador do PC: <http://localhost:3000> (vai abrir a tela de login).

### Terminal 3 — aplicativo no celular (Expo)

```powershell
cd mobile
npx.cmd expo start --lan
```

- Espere aparecer o **QR Code** e deixe a janela aberta.
- Se o Windows perguntar se o Node.js pode acessar a rede, clique em **Permitir** (redes privadas).
- Escaneie o QR Code com o **Expo Go**:
  - Android: abra o Expo Go e use a opção de ler o QR Code.
  - iPhone: use a câmera do celular.
- O celular precisa estar na **mesma rede Wi-Fi** do PC.

### No aplicativo

- O campo **Servidor da API** já vem preenchido com o IP do PC na rede (ex.: `http://192.168.0.15:3000`). Toque em **Testar conexão**; se der certo, faça login com uma das contas de demonstração.
- Se o celular não conectar nesse endereço, descubra o IPv4 do PC no Wi-Fi com `ipconfig` no terminal do PC e ajuste o campo para `http://IP:3000`.
- Contas de demonstração:
  - `carlos@email.com` / `carlos123`
  - `ana@email.com` / `ana123`

## 5. Resumo da ordem

| Janela | Comando | Para que serve |
| --- | --- | --- |
| 1 | `npx.cmd prisma dev start treina` | Banco de dados local (porta 51217) |
| 2 | `npm.cmd run dev` | API + site web (porta 3000) e log das requisições |
| 3 | `cd mobile` e depois `npx.cmd expo start --lan` | App no celular via Expo Go (porta 8081) |

Depois de rodar os três: abra <http://localhost:3000> no navegador e escaneie o QR Code do Terminal 3 no celular.

## 6. Se o celular não conectar

1. Confira se o celular está no mesmo Wi-Fi do PC.
2. Redes de faculdade/visitantes às vezes bloqueiam a comunicação entre dispositivos. Nesse caso, use o **hotspot do celular**:
   - ligue o hotspot no celular e conecte o PC nele;
   - no Terminal 3, pare o Expo (`Ctrl + C`) e rode `npx.cmd expo start --lan` de novo;
   - escaneie o novo QR Code; o IP do PC muda e o campo **Servidor da API** do app se atualiza sozinho.
3. Se o Windows bloquear a conexão, libere as portas no firewall. No PowerShell **como Administrador**:
   ```powershell
   New-NetFirewallRule -DisplayName "Treina API 3000" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
   New-NetFirewallRule -DisplayName "Treina Expo 8081" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
   ```
4. Se o Expo Go reclamar de versão/SDK incompatível, atualize o app na loja.
5. Se o IP do PC mudar (troca de rede), ajuste o campo **Servidor da API** no app usando o IPv4 mostrado por `ipconfig`.

## 7. Problemas comuns

- **`npm` ou `npx` não reconhecido:** o Node.js não está instalado ou o terminal foi aberto antes da instalação. Feche e abra um terminal novo.
- **Erro no PowerShell falando em "execução de scripts" / `npm.ps1`:** use sempre `npm.cmd` e `npx.cmd`, como nos comandos deste guia.
- **Porta em uso (3000, 8081 ou 51217):** já existe outra janela rodando o projeto. Feche os terminais antigos (ou reinicie o PC) e comece de novo pela seção 4.
- **API não sobe:** confira se o Terminal 1 (banco) está rodando. No navegador do PC, <http://localhost:3000/api/health> deve mostrar `{"ok":true,...}`.
- **App abre mas dá erro ao carregar dados:** confirme que o Terminal 2 está rodando e que o campo **Servidor da API** aponta para o IP atual do PC; use **Testar conexão**.
- **Erro de banco inexistente:** o banco `treina_mais` ainda não foi criado nesse computador. Refaça a seção 3 (Terminal 2 ligado e os comandos do Terminal 3).
- **Quer zerar tudo e começar do zero (apaga os dados):** pare o banco com `Ctrl + C` no Terminal 1, rode `npx.cmd prisma dev rm treina --force` e depois repita a seção 3. Rode esse comando com cuidado: ele apaga o banco local.
- **Tela de login não valida:** confira se usou as contas da seção 3; se o banco foi recriado sem seed, rode `npx.cmd prisma db seed` (isso apaga os dados existentes).

## 8. Checklist da apresentação

- [ ] Node.js instalado (`node -v` responde).
- [ ] Configuração inicial feita uma vez com internet (seção 3) e login funcionando.
- [ ] Terminal 1: `prisma dev ls` mostrando `treina running`.
- [ ] Terminal 2: `npm.cmd run dev` mostrando `Servidor rodando em http://localhost:3000`; site abrindo no navegador.
- [ ] Terminal 3: QR Code do Expo aberto; app carregado no celular.
- [ ] Celular e PC na mesma rede; login com `carlos@email.com` / `carlos123` funcionando.
- [ ] Celular carregado e, se possível, com dados móveis ligados (para hotspot de reserva).
