> [!definicao]
>
> A **perícia em celulares** tenta extrair e interpretar o que há em um aparelho, com autorização e sem alterar mais do que o necessário. O obstáculo é bom para todos nós: os celulares atuais **criptografam** tudo, e a chave depende da senha da pessoa.

> [!analogia] O diário com cadeado
>
> A capa conta alguma coisa: de quem é, quando foi comprado, um adesivo da praia. O **conteúdo** está trancado, e a chave não está na loja que o vendeu. Muitas vezes, porém, a dona tirou uma cópia e deixou na gaveta. A cópia **não tem** cadeado.

```animacao
diario-com-cadeado
```

## Primeiro, a lei

Celular guarda a vida inteira. No Brasil, o Supremo decidiu, em 2025, no **Tema 977**:

- Apreender o aparelho em flagrante **não** dá direito a abrir o conteúdo. É preciso **consentimento** livre e expresso, ou **ordem judicial**.
- Se o aparelho foi **esquecido** no local do crime, a polícia pode olhar só para descobrir o autor do fato ou o dono, e precisa justificar depois.

Em uma empresa, vale mais cuidado ainda. O celular **pessoal** do funcionário não é da empresa. Mesmo no corporativo, avise por escrito o que pode ser examinado.

:::perigo
Olhar o celular do parceiro, do filho adulto ou do colega “só para ver” pode ser crime de [invasão de dispositivo](/conceitos/etica-e-lei-carolina-dieckmann). Este artigo não ensina a destravar aparelhos.
:::

## O estado do aparelho muda tudo

| Estado | O que está aberto |
| --- | --- |
| acabou de ligar, ninguém digitou a senha | quase nada; nem as chaves estão na memória |
| ligado, já foi destravado antes | parte das chaves continua disponível |
| destravado, com o dono ajudando | quase tudo |

É por isso que se tenta manter ligado, com bateria, e **sem rede**: modo avião ou uma bolsa que bloqueia o sinal. Com rede, alguém pode apagar tudo de longe.

## Os níveis de extração

| Nível | O que traz | Exige |
| --- | --- | --- |
| manual | fotos da tela, uma a uma | aparelho aberto |
| lógica | o que o sistema entrega a um computador: contatos, fotos, parte dos aplicativos | aparelho aberto e autorizado |
| sistema de arquivos | bancos de dados dos aplicativos, registros internos | ferramentas de laboratório |
| física | todos os bytes | quase impossível em aparelhos atuais, por causa da criptografia |

As ferramentas dos laboratórios de polícia custam caro, são de venda restrita e **não** abrem qualquer modelo, qualquer dia. Depende da versão do sistema.

## Mensagem apagada volta?

Quase nunca, do próprio aparelho. Mas a conversa tinha **duas** pontas, e às vezes uma cópia:

- o celular da **outra** pessoa;
- o backup na nuvem, se não for criptografado de ponta a ponta;
- o computador onde o aplicativo estava ligado;
- a **notificação**, que o sistema pode ter guardado.

O [conteúdo cifrado](/conceitos/criptografia-de-ponta-a-ponta) não está com a empresa do aplicativo. Ela pode ter dados sobre a conversa: quem, quando, de que endereço.

## O horário, outra vez

Os aplicativos do iPhone costumam contar segundos desde **2001**. Os de Android, milissegundos desde 1970:

```bash
date -u -d '2001-01-01 UTC + 820152727 seconds' +'%F %T UTC'
date -u -d "@$((1798459927000 / 1000))" +'%F %T UTC'
```

```text saída
2026-12-28 12:12:07 UTC
2026-12-28 12:12:07 UTC
```

Os dois números dizem o **mesmo** instante.

## “Acho que meu celular foi invadido”

É a pergunta real da maioria. Comece pelo comum:

- [ ] Aparelhos conectados à conta Google ou Apple: algum desconhecido?
- [ ] WhatsApp e Telegram: **aparelhos conectados**
- [ ] Aplicativos com permissão de **acessibilidade** ou de administrador
- [ ] Perfis de configuração instalados (iPhone) ou perfil de trabalho
- [ ] Encaminhamento de chamadas ligado
- [ ] Sistema atualizado

Quase sempre, a invasão é da **conta**, e não do aparelho. Ou de alguém com acesso físico, que instalou um aplicativo de vigilância. Se houver medo de violência dentro de casa, procure ajuda **antes** de remover: a pessoa pode perceber. No Brasil, o **180** é a Central de Atendimento à Mulher, gratuita, a qualquer hora.

Jornalistas e ativistas podem ser alvo de espionagem cara. Para eles existe o **MVT** (*Mobile Verification Toolkit*), livre, criado pela Anistia Internacional. Ele examina uma cópia de segurança, com o **consentimento** do dono, e procura sinais conhecidos. O iPhone tem o Modo de Isolamento, e o Android, a Proteção Avançada.

## Recebeu um aparelho em um caso?

1. Não desligue, não destrave, não “dê uma olhada”.
2. Ponha em modo avião, se der sem senha, e ligue a um carregador.
3. Fotografe a tela e o estado.
4. Anote modelo, número, quem entregou e a hora.
5. Lacre e chame um especialista.

> [!nao] Desconfie de promessas
>
> “Recuperamos qualquer conversa apagada” e “aplicativo que espiona sem deixar rastro” são, na melhor hipótese, mentira. Na pior, é o golpe, ou o crime.

> [!atencao] Prepare o seu
>
> Senha de seis dígitos ou mais, sistema atualizado e bloqueio automático curto. Quem perde um celular assim perde o aparelho, e não a vida digital.
