> [!definicao]
>
> A **conta da Cloudflare** guarda os seus domínios e produtos. Quem entra nela pode mandar o seu site para qualquer lugar. Por isso a segurança vem junto com o cadastro.

> [!analogia] A chave do quadro de luz
>
> Trocar a fechadura da sala não adianta se qualquer um entra no **quadro de luz** e desliga a casa toda. A conta da Cloudflare é esse quadro. Ela merece o cadeado mais forte que você tem.

```animacao
chave-do-quadro-de-luz-cloudflare
```

## Antes de clicar

Escolha o e-mail com calma. Duas perguntas ajudam:

- **Ele continua funcionando se o site cair?** Um e-mail `voce@exemplo.com.br` depende do domínio que está na Cloudflare. Se algo der errado no domínio, você perde o site e o e-mail de recuperação juntos.
- **Mais alguém consegue ler, se você faltar?** Em uma empresa, a conta não pode morrer com a saída de uma pessoa.

A própria documentação recomenda um endereço de um provedor conhecido, separado do domínio.

## O cadastro

**Criar a conta**

```fluxo
Abra dash.cloudflare.com/sign-up
Digite o e-mail e uma senha nova, feita por um gerenciador de senhas
Selecione Create Account
Abra o e-mail que chegou e confirme o endereço
```

Também dá para entrar com Google, GitHub ou Apple. Nesse caso a segurança é a daquela outra conta, e é lá que a verificação em duas etapas precisa estar ligada.

## A segunda tranca

**Verificação em duas etapas** (2FA) pede duas provas: a senha, que você sabe, e um aparelho, que você tem. Um ladrão com a sua senha fica do lado de fora.

**Ligar a verificação**

```fluxo
Clique no seu usuário e depois em My Profile
Entre em Authentication
Escolha o método e selecione Add
Confirme a sua identidade
Baixe os códigos de backup
```

| Método | Como é | Força |
| --- | --- | --- |
| Chave de segurança | Digital, rosto ou um chaveiro USB | A maior. Não funciona em site falso |
| Aplicativo de códigos | Seis números que mudam a cada 30 segundos | Boa |
| E-mail | Um código chega na caixa de entrada | Melhor que nada |

A recomendação oficial é ligar **pelo menos dois** métodos. Se um quebra, o outro abre.

## Os códigos de backup

São senhas de uso único, para o dia em que o celular cair na piscina. Imprima ou guarde no gerenciador de senhas. Guardar só no próprio celular não resolve o dia da piscina.

Gerar uma lista nova cancela a antiga.

## Trabalhando em equipe

Não divida a senha. Convide cada pessoa com o e-mail dela e o [papel certo](/conceitos/membros-e-permissoes-na-cloudflare). Quem cuida do conteúdo pode limpar o cache sem poder apagar o domínio.

Quem administra a conta também pode exigir verificação em duas etapas de todos os membros.

> [!sim] Confira quem está dentro
>
> Uma vez por mês, abra a lista de membros e os [tokens de API](/conceitos/tokens-de-api-da-cloudflare). Ex-funcionário na lista é a falha mais comum.

> [!nao] Repetir a senha de outro site
>
> Senhas vazadas de uma loja qualquer são testadas em bancos, e-mails e painéis como este. Uma senha, um lugar.

> [!atencao] Há um registro de tudo
>
> O **Audit Log** mostra quem mudou o quê e quando. Se o site amanhecer estranho, essa é a primeira tela a abrir. Veja [Auditoria](/conceitos/auditoria-na-cloudflare).
