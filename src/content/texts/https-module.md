## O que é o módulo https?

> [!definicao]
>
> O módulo **HTTPS (`https`)** é a versão blindada do `http`. Ele junta o servidor HTTP com o módulo `tls` (Transport Layer Security), que criptografa a conexão.

Aqui a conversa muda de “como criar uma rota” para **segurança, conformidade e desempenho**.

## A anatomia de um servidor seguro

Antes de qualquer dado HTTP, cliente e servidor fazem o **handshake TLS**. Para isso, o servidor precisa de dois arquivos, em geral no formato PEM:

- **Chave privada (`key.pem`):** a identidade secreta do servidor. Nunca deve sair dele.
- **Certificado (`cert.pem`):** contém a chave pública e a assinatura de uma autoridade certificadora (CA), que atesta: “este servidor é quem diz ser”.

```js
import fs from "node:fs";
import https from "node:https";

// Leitura síncrona: aceitável aqui, porque só ocorre na inicialização.
// Se falhar, a aplicação nem deve subir.
const options = {
  key: fs.readFileSync(process.env.TLS_KEY_PATH),
  cert: fs.readFileSync(process.env.TLS_CERT_PATH),
};

https
  .createServer(options, (req, res) => res.end("Conexão segura!"))
  .listen(443, () => console.log("HTTPS na porta 443"));
```

## Endurecimento — só versões modernas

O TLS 1.0 e o 1.1 são inseguros e reprovados por normas como o **PCI DSS**, dos cartões de crédito. O Node já recusa os dois por padrão. Ainda assim, vale deixar a regra explícita:

```js
const options = {
  key,
  cert,
  minVersion: "TLSv1.2", // já é o padrão; aqui fica documentado
};
```

Só defina `ciphers` se uma auditoria exigir. Uma lista feita à mão envelhece e acaba menos segura que a do Node.

## Onde encerrar o TLS? — a decisão de arquitetura

### No balanceador

Nginx ou um load balancer recebe HTTPS e repassa HTTP para o Node, dentro da rede privada. É o **TLS termination**, o padrão de mercado.

### No próprio Node

Você usa o módulo `https` direto. Faz sentido no desenvolvimento local, em redes **zero trust**, onde nem a rede interna é confiável, e na comunicação direta entre serviços sensíveis.

---

> [!sim] Por que o balanceador costuma vencer
>
> Os certificados ficam em um lugar só, com renovação automática, e o Node não gasta CPU com o handshake, que é a parte cara. Se a política exigir, o balanceador também pode falar HTTPS com o Node.

## mTLS — os dois lados se identificam

No HTTPS comum, só o servidor prova quem é. No **mutual TLS (mTLS)**, o servidor também exige um certificado do **cliente**. É comum entre servidores, como no Open Finance e em gateways de pagamento.

```js
const options = {
  key: fs.readFileSync("server-key.pem"),
  cert: fs.readFileSync("server-cert.pem"),

  // As CAs em que confio para assinar os clientes
  ca: fs.readFileSync("client-ca.pem"),
  requestCert: true, // pede o certificado ao cliente
  rejectUnauthorized: true, // recusa a conexão se for inválido
};

https
  .createServer(options, (req, res) => {
    // Se chegou aqui, o certificado do cliente é válido
    const { subject } = req.socket.getPeerCertificate();
    console.log(`Cliente autenticado: ${subject.CN}`);
    res.end("Acesso autorizado");
  })
  .listen(8443);
```

O certificado diz **quem** é o cliente. O que ele pode fazer continua sendo uma decisão da aplicação.

## Desenvolvimento local

Um certificado feito à mão gera o aviso de “não seguro” no navegador. Padronize o **`mkcert`** na equipe: ele cria uma CA local e emite certificados aceitos na sua máquina.

```bash
mkcert -install   # cria a CA local e a registra no sistema
mkcert localhost  # gera localhost.pem e localhost-key.pem
```

O navegador passa a aceitar. Já o **Node, como cliente**, usa a própria lista de CAs e precisa ser avisado:

```bash
NODE_EXTRA_CA_CERTS="$(mkcert -CAROOT)/rootCA.pem" node app.js
```

> [!nao] Não desligue a verificação
>
> `NODE_TLS_REJECT_UNAUTHORIZED=0` faz o erro sumir, mas aceita **qualquer** certificado, inclusive o de um atacante. É comum essa “solução” ir parar em produção.

## Resumo

1. **Em produção, prefira o balanceador** para cuidar dos certificados.
2. **Não fixe os caminhos no código:** use variáveis de ambiente.
3. **Nunca envie a chave privada para o Git.** Se aconteceu, gere outra: apagar o arquivo não limpa o histórico.
4. **Use mTLS** quando a comunicação entre serviços for crítica.
