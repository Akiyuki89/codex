> [!definicao]
>
> Uma **autoridade certificadora**, ou **CA**, confere quem controla um domínio e **assina** um certificado dizendo isso. **PKI**, infraestrutura de chaves públicas, é tudo o que sustenta essa confiança: as CAs, as regras, as chaves, a revogação e a auditoria.

> [!analogia] O amigo do amigo
>
> Chega um menino novo ao recreio. Você não o conhece, mas a **Bia** diz: “é meu primo, pode jogar”. Você confia na Bia, então confia nele. Se a Bia começa a apresentar **qualquer um** em troca de figurinhas, o problema fica grande: todos os “primos” dela perdem o crédito **de uma vez**. E alguém anota, em um **caderno aberto**, quem a Bia apresentou.

```animacao
amigo-do-amigo-cy
```

## A cadeia

**De quem você confia até o site**

```fluxo
Raiz: já vem no sistema ou no navegador
Intermediária: assinada pela raiz
Certificado do site: assinado pela intermediária
```

A raiz fica **desligada da rede**, em um cofre, e quase nunca é usada. O trabalho diário é da intermediária. Se esta vazar, cancela-se só ela, e a raiz assina outra.

## Quem escolhe a lista

O Windows, a Apple, a Mozilla e o Chrome mantêm **programas de raízes**. Uma CA precisa passar por auditoria e seguir as regras do [CA/Browser Forum](https://cabforum.org/). Quem descumpre sai da lista, e já aconteceu com CAs grandes.

Veja as do seu Linux:

```bash
awk -v cmd='openssl x509 -noout -subject' '/BEGIN/{close(cmd)};{print | cmd}' /etc/ssl/certs/ca-certificates.crt | head -n 5
```

São mais de cem. Você confia em todas, e provavelmente não conhece nenhuma.

## O ponto fraco do desenho

**Modelo mental.** Qualquer CA da lista pode emitir para **qualquer** site. A segurança do seu domínio depende da pior delas.

**Impacto.** Um certificado emitido por engano ou fraude permite que alguém se passe pelo portal, com cadeado e tudo.

**Como se protege:**

| Controle | O que faz |
| --- | --- |
| **Validação do domínio** | A CA só emite para quem mostra controlar o DNS ou o site |
| **Certificate Transparency** | Todo certificado público vai para um registro aberto. Os navegadores exigem |
| **CAA** | Um registro no DNS diz quais CAs podem emitir para você |
| **Prazo curto** | Um certificado errado vence logo |

## Vigiar o que emitem em seu nome

O registro público funciona como alarme. Assine um aviso de novos certificados para o **seu** domínio, em serviços como o [crt.sh](https://crt.sh/) ou o do seu provedor. Chegou um que ninguém pediu? Trate como incidente:

- [ ] Confirme com a equipe se foi um teste
- [ ] Veja **qual** CA emitiu e com que validação
- [ ] Confira se alguém mexeu no DNS ou no servidor
- [ ] Peça a revogação à CA
- [ ] Troque as senhas da conta de DNS

Lembre que o registro é público nos dois sentidos: nomes como `novo-sistema-secreto.escola.example` ficam à vista. Para nomes internos, use um certificado curinga ou uma [CA própria](/conceitos/a-sua-propria-autoridade-certificadora).

## Dizer quem pode emitir

```text zona DNS
escola.example.   IN CAA 0 issue "letsencrypt.org"
escola.example.   IN CAA 0 issuewild ";"
escola.example.   IN CAA 0 iodef "mailto:seguranca@escola.example"
```

A primeira linha autoriza uma CA. A segunda proíbe curingas. A terceira diz para onde avisar. Toda CA pública é obrigada a consultar o CAA **antes** de emitir.

## Cancelar é a parte difícil

Se a chave vaza, o certificado precisa ser **revogado**. Existem listas, as CRLs, e consultas na hora, o OCSP. Na prática, muitos programas não conferem, ou seguem em frente quando a consulta falha. Os navegadores passaram a distribuir listas próprias, e o setor aposta em **prazos curtos**. Por isso, a renovação precisa ser automática.

## Três tipos, o mesmo cadeado

| Tipo | O que foi conferido |
| --- | --- |
| **DV** | Controle do domínio |
| **OV** | Domínio e existência da empresa |
| **EV** | Uma conferência mais longa da empresa |

A cifra é a mesma nos três. Os navegadores deixaram de destacar o EV.

> [!nao] Ler o cadeado como “site honesto”
>
> O certificado prova que você fala com **aquele domínio**. Um site falso também tem certificado válido, para o domínio **dele**. O cadeado protege o caminho, e o endereço ainda precisa ser o certo.

> [!atencao] Raiz instalada à mão
>
> Instalar uma raiz no computador dá a quem tem a chave dela o poder de se passar por **qualquer** site para você. Empresas fazem isso para inspecionar tráfego. Se um programa ou um “suporte” pede para instalar uma, pare e pergunte à equipe de TI.
