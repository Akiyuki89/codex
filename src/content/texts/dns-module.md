## O que é o módulo dns?

> [!definicao]
>
> O módulo **DNS (`dns`)** traduz nomes, como `google.com`, em endereços IP. Costuma ser subestimado, mas entender como ele funciona faz diferença na performance de rede.

O ponto principal: **nem toda função de DNS do Node.js funciona da mesma forma**. Há dois caminhos.

### Pelo sistema operacional

Usa a configuração da máquina. É o `dns.lookup()`.

### Direto pela rede

Fala com os servidores DNS. É a família `dns.resolve()`.

---

## Pelo sistema — com dns.lookup()

É a função que o Node usa **automaticamente** quando você faz uma requisição HTTP ou se conecta ao banco.

- **Como funciona:** chama a função `getaddrinfo` do sistema operacional.
- **O que respeita:** o arquivo `/etc/hosts` e as configurações locais de rede.
- **Onde roda:** na **thread pool da libuv**, porque essa chamada é bloqueante.

```js
import dns from "node:dns/promises";

try {
  const { address, family } = await dns.lookup("localhost");
  console.log(`IP: ${address}, versão: IPv${family}`);
} catch {
  console.error("Host não encontrado");
}
```

> [!atencao] O risco escondido
>
> A thread pool tem **4 threads** por padrão, e a mesma fila atende leitura de arquivos e parte da criptografia. Consultas de DNS lentas podem deixar essas outras tarefas esperando. O tamanho muda com a variável `UV_THREADPOOL_SIZE`.

## Pela rede — com dns.resolve()

Estas funções não passam pelo sistema. Usam uma biblioteca chamada **c-ares**.

- **Como funciona:** o Node monta a consulta e a envia aos servidores DNS configurados.
- **O que ignora:** o `/etc/hosts`.
- **Onde roda:** no event loop, sem ocupar a thread pool. Boa opção para muitas consultas simultâneas.

As variações mais comuns:

- **`resolve4(host)`:** endereços IPv4. É o mesmo que `resolve(host)`, cujo padrão é o registro A.
- **`resolve6(host)`:** endereços IPv6.
- **`resolveMx(host)`:** servidores de e-mail do domínio.
- **`resolveTxt(host)`:** registros de texto, usados em SPF e na validação de domínio.

```js
import dns from "node:dns/promises";

const ips = await dns.resolve4("google.com");
console.log("IPs:", ips);

const servidores = await dns.resolveMx("gmail.com");
console.log("E-mail:", servidores);
// [{ exchange: "gmail-smtp-in.l.google.com", priority: 5 }, ...]
```

## DNS reverso — do IP para o nome

O `dns.reverse()` faz o caminho contrário, usando os registros PTR:

```js
const nomes = await dns.reverse("8.8.8.8");
console.log(nomes); // ["dns.google"]
```

Um uso real é conferir se um suposto “Googlebot” é mesmo do Google. Só que o dono de um IP escolhe o nome que ele mostra, então o reverso **sozinho não prova nada**. Confirme nos dois sentidos:

```js
async function ehGooglebot(ip) {
  try {
    const [nome] = await dns.reverse(ip);
    if (!/\.(googlebot|google)\.com$/.test(nome)) return false;

    const ips = await dns.resolve4(nome);
    return ips.includes(ip); // o nome aponta de volta para o mesmo IP?
  } catch {
    return false;
  }
}
```

## Cache

> [!atencao] O Node não guarda os resultados
>
> Cem chamadas a `dns.resolve("google.com")` são cem consultas pela rede. O `lookup()` também não tem cache no Node: depende do sistema operacional.

Se a aplicação consulta muito DNS, há três saídas, da mais simples à mais trabalhosa:

1. **Reaproveitar conexões** (keep-alive). Uma conexão aberta não precisa de nova consulta.
2. **Usar uma biblioteca**, como `cacheable-lookup`, no agente HTTP.
3. **Guardar em memória ou no Redis**, respeitando o TTL do registro.

## Resumo

| | `lookup` | `resolve` |
| --- | --- | --- |
| Pergunta para | O sistema operacional | O servidor DNS |
| Lê o `/etc/hosts` | Sim | Não |
| Onde roda | Thread pool | Event loop |
| Quem usa | Requisições HTTP e conexões, por padrão | Você, quando precisa de registros específicos |
