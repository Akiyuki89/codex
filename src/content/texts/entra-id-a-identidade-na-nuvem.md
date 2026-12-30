> [!definicao]
>
> O **Entra ID** é o serviço de identidade da Microsoft na nuvem. É ele quem confere você no Microsoft 365, no Azure e em sites ligados. Chamava-se Azure AD até 2023. Não tem controladores, GPO nem Kerberos: funciona pela web, com [OAuth](/conceitos/oauth-2-passo-a-passo) e tokens.

> [!analogia] O cartão do ônibus no celular
>
> Antes era um bilhete de papel, e bastava guardá-lo bem. Agora o cartão está no celular, funciona em qualquer cidade e recarrega sozinho. Ótimo. Mas aquele joguinho pediu *permissão para usar o seu cartão*, você tocou em *aceitar*, e ele anda de ônibus com você até hoje.

```animacao
cartao-de-onibus
```

## O que muda

| No domínio | Na nuvem |
| --- | --- |
| ingresso do Kerberos | token, com validade curta, e um de renovação |
| GPO | Intune e Acesso Condicional |
| Domain Admins | Administrador Global |
| estar na rede | não existe “dentro” |
| copiar a prova da memória | copiar o **cookie** ou o token |

A penúltima linha muda a defesa. A página de entrada está na internet, para o mundo inteiro, por projeto. Quem decide é a política.

## O primeiro dia

- [ ] **Padrões de segurança** ligados. São gratuitos, exigem MFA e bloqueiam a autenticação antiga. Quem tem licença usa o **Acesso Condicional** no lugar.
- [ ] MFA resistente a golpe ([passkey](/conceitos/mfa-e-passkeys)) para quem administra.
- [ ] De dois a quatro administradores globais, com contas **só** da nuvem.
- [ ] Duas contas de emergência, com chave física guardada e alerta de uso.
- [ ] Autorização de aplicativos: pessoas **pedem**, alguém aprova.
- [ ] Convite de visitantes limitado.
- [ ] Papel com hora marcada (PIM), se houver licença.
- [ ] Registros enviados para fora, porque a guarda padrão é curta.

Desde outubro de 2024, a Microsoft exige MFA nos portais de administração do Azure e do Entra. Em outubro de 2025, começou a exigir também nas ferramentas de linha de comando que **alteram** recursos.

## Uma política em palavras

O Acesso Condicional é uma lista de “se, então”. Modelar antes evita trancar a escola:

```py acesso.py
def decide(p):
    if p.get("emergencia"):
        return "entra, e TODOS são avisados"
    if p.get("protocolo") == "antigo":
        return "BLOQUEIA: não sabe pedir MFA"
    if p.get("fluxo") == "codigo de dispositivo" and p.get("aparelho") != "tela da sala":
        return "BLOQUEIA: fluxo muito usado em golpe"
    if p.get("admin"):
        return "exige passkey e máquina gerenciada" if p.get("gerenciado") else "BLOQUEIA: administrador em máquina qualquer"
    if p.get("risco") == "alto":
        return "exige troca de senha com MFA"
    return "exige MFA"

for nome, p in {
    "Ana, no celular dela": {},
    "leitor de e-mail de 2012": {"protocolo": "antigo"},
    "Eva, no notebook da filha": {"admin": True},
    "Eva, na estação limpa": {"admin": True, "gerenciado": True},
    "código digitado a pedido de alguém": {"fluxo": "codigo de dispositivo"},
    "conta do envelope": {"emergencia": True, "admin": True},
}.items():
    print(f"{nome:<36}{decide(p)}")
```

O resultado:

```text saída
Ana, no celular dela                exige MFA
leitor de e-mail de 2012            BLOQUEIA: não sabe pedir MFA
Eva, no notebook da filha           BLOQUEIA: administrador em máquina qualquer
Eva, na estação limpa               exige passkey e máquina gerenciada
código digitado a pedido de alguém  BLOQUEIA: fluxo muito usado em golpe
conta do envelope                   entra, e TODOS são avisados
```

Na ferramenta de verdade, use o modo **somente relatório** por uma semana. Ele mostra quem teria sido barrado.

## Três golpes que ignoram a senha

**Aplicativo com permissão.** A pessoa clica em “aceitar”, e um aplicativo estranho passa a ler o e-mail dela. Trocar a senha **não tira** o acesso. Tire o consentimento.

**Código de dispositivo.** Alguém pede para digitar um código em uma página verdadeira da Microsoft. Quem recebe o acesso é o outro lado. O fluxo existe para televisões. A própria Microsoft oferece uma política que o bloqueia.

**Página no meio.** Um site falso repassa tudo, inclusive o MFA por código, e fica com o cookie. Passkey não funciona na página falsa. Por isso ela aparece tanto neste curso.

## A ponte

Escolas com domínio local costumam **sincronizar** as contas. O servidor que faz isso tem poder nos dois lados:

```ramos
Por onde o problema passa
Domínio invadido -> a nuvem recebe senhas e contas dele
Nuvem invadida -> volta pelo que for gravado no domínio
Administrador global sincronizado -> os dois caem juntos
```

- [ ] Servidor de sincronia na [camada zero](/conceitos/contas-em-camadas-tiering).
- [ ] Contas administrativas da nuvem **sem** sincronia, e as do domínio também não sobem.
- [ ] Sincronizar só as OUs necessárias.
- [ ] Versão do programa em dia.

## Perceber

- regra nova na caixa de e-mail, encaminhando para fora;
- aplicativo com permissão de **ler todos os e-mails**;
- segredo novo em um aplicativo antigo;
- método de MFA trocado logo depois de uma entrada estranha;
- conta de emergência usada;
- política de acesso alterada.

Os três primeiros são também formas de [persistência](/conceitos/persistencia-onde-o-invasor-se-esconde). No incidente, revogar sessões, tirar consentimentos e conferir segredos vem junto com a troca de senha.

> [!nao] Sem conta na nuvem
>
> Nenhum ambiente do Entra foi configurado aqui. As datas e os recursos vêm da documentação, e a política é uma função em Python. Os recursos pagos mudam de pacote: confira.

> [!atencao] Conte os aplicativos
>
> No portal, a lista de aplicativos corporativos mostra o que já foi autorizado. Em uma escola de duzentas pessoas, costumam ser dezenas. Comece pelos que ninguém reconhece.

## Fontes

- [Microsoft: padrões de segurança](https://learn.microsoft.com/en-us/entra/fundamentals/security-defaults)
- [Microsoft: MFA obrigatório](https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication)
- [Microsoft: políticas gerenciadas, código de dispositivo](https://learn.microsoft.com/en-us/entra/identity/conditional-access/managed-policies)
