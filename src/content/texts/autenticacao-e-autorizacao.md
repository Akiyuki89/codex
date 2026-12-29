> [!definicao]
>
> **Autenticação** é provar **quem você é**: senha, passkey, código no celular. **Autorização** é decidir **o que você pode**: ver este boletim, apagar aquele aviso. A primeira acontece na entrada. A segunda, em cada porta.

> [!analogia] A visita no hospital
>
> Na recepção, você mostra o documento e recebe um adesivo de **visitante**. Está identificado. Isso não abre todos os quartos. Na porta do 304, a enfermeira confere se você está na lista **daquele paciente**. E ninguém entra na farmácia com adesivo de visitante. Um hospital que só confere na recepção tem um problema: basta errar o número do quarto, sem querer ou de propósito.

```animacao
visita-no-hospital-cy
```

## As duas perguntas

| | Autenticação | Autorização |
| --- | --- | --- |
| Pergunta | Quem é você? | Você pode fazer isto, com este registro? |
| Quando | Ao entrar, e antes de ações graves | **Em todo pedido** |
| Se falha | `401` | `403` ou `404` |

## A falha da autorização: trocar o número

**Modelo mental.** A Ana abre o boletim dela em `/api/boletins/7`. O programa confere que ela está logada e entrega o boletim do número pedido. Ninguém perguntou se o boletim é **dela**. É a visita que entra no quarto errado. Os nomes são **IDOR** e **BOLA**, e a falha é a número 1 da lista de [APIs do OWASP](https://owasp.org/www-project-api-security/).

**Impacto.** Um usuário comum lê ou altera os dados de todos.

**Como corrigir.** A conferência do dono fica junto da busca:

```js
const b = boletins[m[1]];
if (!b || (s.papel !== "professor" && b.aluno !== s.alunoId)) {
  registra("acesso_negado", { ip, usuario: s.usuario, recurso: `boletim/${m[1]}` });
  return json(res, 404, { erro: "não encontrado" });
}
```

Com a sessão da Ana, que é a aluna 7:

```text
boletim 7     {"aluno":7,"nota":9.5}         200
boletim 8     {"erro":"não encontrado"}      404
boletim 99    {"erro":"não encontrado"}      404
```

O 8 existe e o 99 não, mas a resposta é igual. Assim, ela não conta quais números existem. Já apagar um aviso é uma função que a Ana sabe que existe, e o portal responde `403`: “só professores apagam avisos”.

**Como aparece no log:**

```bash
jq -c 'select(.evento=="acesso_negado") | [.usuario,.recurso]' /var/log/portal.log
```

```json
["ana","boletim/8"]
["ana","boletim/99"]
["ana","avisos/1"]
```

Uma negativa é engano. Uma conta com dezenas de negativas, em números seguidos, é alguém percorrendo a lista. E, se a conferência não existir, tudo sai com `200` e **nada** aparece. Escreva um teste que entra como um usuário e pede o registro de outro.

## As falhas da autenticação

**Modelo mental.** O login é uma porta pública, e programas testam senhas sem parar. A forma mais comum não é adivinhar: é usar pares de e-mail e senha **vazados de outros sites**, contando com senhas repetidas. O nome é ***credential stuffing***.

| No log | Hipótese |
| --- | --- |
| Uma conta, muitas falhas | Alguém insistindo, ou a própria pessoa esquecida |
| Muitas contas, poucas falhas em cada | Senhas vazadas, ou uma senha comum testada em todos |
| Falhas e, de repente, um sucesso | Investigue já |

No Nginx, um limite só para o login:

```text nginx.conf
limit_req_zone $binary_remote_addr zone=login:1m rate=5r/m;
limit_req_status 429;

location = /entrar { limit_req zone=login burst=4 nodelay; proxy_pass http://127.0.0.1:3000; }
```

Oito senhas erradas em sequência:

```text
401 401 401 401 401 429 429 429
```

O limite por IP não basta, porque os testes vêm de muitos endereços. Some um limite por **conta** e um segundo fator.

## Uma resposta só para todo erro

“Usuário não existe” e “senha errada” ensinam quem tem conta. O portal responde sempre “usuário ou senha incorretos”. Quando a conta não existe, ele confere uma senha falsa mesmo assim, para o **tempo** não contar o segredo:

```js
const certo = timingSafeEqual(resumo(f.get("senha") ?? ""), u?.senha ?? ninguem);
```

- [ ] Senhas guardadas com Argon2id, scrypt ou bcrypt, e nunca em texto
- [ ] Segundo fator, de preferência passkey, obrigatório para administradores
- [ ] Senha nova conferida contra listas de senhas vazadas
- [ ] “Esqueci a senha” com código de uso único e prazo curto
- [ ] Rota nova nasce **fechada**: sem regra, ninguém entra

> [!nao] Esconder o botão e chamar de permissão
>
> Tirar o “Apagar” da tela do aluno é bom para a tela. A rota `DELETE` continua lá. A regra que vale é a do servidor.

> [!atencao] O papel certo ainda pode ser demais
>
> “Professor” vê todos os boletins, ou só os das **suas** turmas? Papéis largos crescem com o tempo. Reveja quem tem o quê a cada semestre, com a mesma ideia de [menor privilégio](/conceitos/sudo-e-menor-privilegio).
