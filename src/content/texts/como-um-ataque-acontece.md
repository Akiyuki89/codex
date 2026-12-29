> [!definicao]
>
> Um **ataque** raramente é um golpe só. É uma **sequência**: conhecer o alvo, entrar, se firmar, andar por dentro e, enfim, causar o estrago. Interromper **qualquer** elo impede o final.

> [!analogia] O rato e o queijo
>
> O **rato** quer o queijo. Precisa achar o **buraco** no muro, atravessar a **cozinha** sem o gato ver, subir na **mesa** e abrir a **queijeira**. Quem protege o queijo olha só para a queijeira? Pode tapar o buraco. Pode deixar o gato na cozinha. Pode pôr farinha no chão e ver as **patinhas**. O rato precisa acertar **tudo**. Você precisa que **uma** coisa funcione.

```animacao
rato-e-o-queijo-cy
```

## Uma história, passo a passo

É fictícia, montada com o que mais se repete nos relatórios. Vamos contar o que acontece e o que se vê, sem ensinar a fazer.

| Quando | O que aconteceu | O que dava para ver |
| --- | --- | --- |
| Segunda | Alguém descobre o endereço de um servidor de testes da escola | Nada, ou visitas estranhas no log |
| Quarta, 23h | Entra com uma senha vazada de **outro** site | Login em horário e lugar incomuns |
| Quarta, 23h20 | Cria uma segunda conta, para poder voltar | **Conta nova**, criada de madrugada |
| Sexta | Olha a rede e acha o servidor de arquivos | Um servidor de testes conversando com quem nunca conversou |
| Sábado, 2h | Copia os arquivos para fora | **Muitos dados** saindo |
| Sábado, 4h | Apaga os backups e embaralha tudo | Backup falhando, disco a mil |
| Segunda, 7h | A secretaria chega e nada abre | Todo mundo vê |

Foram **quatro dias** entre a entrada e o estrago. Cada linha da terceira coluna era uma chance.

## Os nomes que você vai encontrar

O [MITRE ATT&CK](https://attack.mitre.org/) é um catálogo público do que atacantes de verdade fazem. Ele organiza tudo em **táticas**, que respondem “para quê?”. Resumindo as quinze em seis perguntas:

| Pergunta de quem ataca | Táticas do ATT&CK |
| --- | --- |
| O que existe ali? | Reconhecimento, preparação de recursos |
| Como entro? | Acesso inicial, execução |
| Como fico? | Persistência, escalada de privilégios |
| Como não me veem? | Discrição, enfraquecer as defesas |
| Aonde vou? | Roubo de credenciais, descoberta, movimento lateral |
| O que levo ou estrago? | Coleta, comando e controle, saída de dados, impacto |

Outro modelo famoso é a [*Cyber Kill Chain*](https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html), com sete etapas em linha. A vida real pula, volta e repete etapas. Os modelos servem para **conversar** e para achar buracos na defesa.

## Quebrar um elo

| Elo | O que impede | O que avisa |
| --- | --- | --- |
| Descobrir o servidor | [Desligar](/conceitos/superficie-de-ataque) o que não se usa | Inventário mensal |
| Entrar com a senha vazada | [Passkey](/conceitos/mfa-e-passkeys) | Login de lugar novo |
| Criar conta | [Menor privilégio](/conceitos/menor-privilegio) | Alerta de conta nova |
| Andar pela rede | [Segmentação](/conceitos/segmentacao-de-rede) | Conexão que nunca existiu |
| Copiar os dados | Saída restrita | Volume fora do comum |
| Apagar o backup | Cópia que **não se apaga** | Falha de backup |

Repare que a escola não precisava de tudo. **Uma** passkey encerrava a história na quarta-feira. Um backup fora do alcance não evitaria a invasão, e a segunda-feira seria só um dia ruim.

## Faça com a sua folha

**Um ataque de papel**

```fluxo
Escolha o que não pode perder
Imagine alguém querendo isso
Escreva cinco passos até lá
Em cada passo: o que impede? O que avisa?
Marque o passo sem resposta
Resolva esse primeiro
```

Quando quiser um método mais completo, veja [Árvores de ataque](/conceitos/arvores-de-ataque).

- [ ] Sei apontar em qual etapa cada defesa minha age
- [ ] Pelo menos uma delas **avisa**, em vez de só impedir
- [ ] Alguém lê o aviso no sábado às duas da manhã

> [!nao] Proteger só a porta
>
> Se toda a defesa está na entrada, quem passa por ela anda livre. E alguém sempre passa um dia. Ponha algo depois da porta, nem que seja a farinha no chão.

> [!atencao] O rastro mais claro vem antes
>
> Quando a tela do resgate aparece, tudo já aconteceu. Os sinais bons são os **sem graça**: uma conta criada, um backup que falhou, um servidor que ninguém lembrava. Aprenda a achar isso interessante.
