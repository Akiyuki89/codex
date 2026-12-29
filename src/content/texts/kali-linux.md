> [!definicao]
>
> O **Kali Linux** é uma distribuição baseada em Debian, mantida pela OffSec, que reúne ferramentas de **auditoria e diagnóstico** de segurança. O que ela tem de especial é a **seleção**: tudo empacotado, testado junto e atualizado do mesmo lugar.

> [!analogia] A maleta do chaveiro
>
> O chaveiro tem uma **maleta** com cada ferramenta no seu lugar. Ela é ótima para o trabalho dele. Ninguém usa a maleta para preparar o jantar nem **mora** dentro dela. Ter a maleta não transforma ninguém em chaveiro. E o chaveiro sério só abre a porta depois de o **dono** pedir, com documento na mão.

```animacao
maleta-do-chaveiro-cy
```

## Por que não como sistema principal

A [documentação do Kali](https://www.kali.org/docs/introduction/should-i-use-kali-linux/) é direta: ele **não** é recomendado para quem está começando no Linux nem para quem procura um sistema de uso geral.

| No dia a dia você quer | O Kali oferece |
| --- | --- |
| Estabilidade | Atualização contínua, que às vezes quebra algo |
| Programas variados | Repositório próprio; misturar outros costuma dar problema |
| Menos coisas instaladas | Centenas de ferramentas, cada uma com as suas falhas |
| Um lugar para os seus dados | Uma máquina que você vai **apagar** muitas vezes |

O último ponto decide. Um sistema de laboratório se restaura toda semana. As suas fotos não deviam estar nele.

## Conferir antes de instalar

Uma imagem falsa de um sistema de segurança seria um ótimo disfarce. Confira em dois passos: a lista é mesmo da equipe do Kali? O arquivo bate com a lista?

```bash
curl -fLO https://cdimage.kali.org/current/SHA256SUMS
curl -fLO https://cdimage.kali.org/current/SHA256SUMS.gpg
curl -fL https://archive.kali.org/archive-key.asc | gpg --import
gpg --verify SHA256SUMS.gpg SHA256SUMS
```

```text
gpg: Good signature from "Kali Linux Archive Automatic Signing Key (2025) <devel@kali.org>" [unknown]
Primary key fingerprint: 827C 8569 F251 8CC6 77FE  CA1A ED65 462E C8D5 E4C5
```

O `[unknown]` diz que o seu computador ainda não conhece essa chave. Compare a impressão digital com a da [página oficial](https://www.kali.org/docs/introduction/download-images-securely/). Acrescentamos **uma letra** à lista, e a resposta virou `BAD signature`. Com a lista confirmada, confira a imagem:

```bash
sha256sum -c --ignore-missing SHA256SUMS
```

> [!atencao] O que testamos aqui
>
> Executamos a verificação da assinatura e abrimos a imagem oficial de contêiner, `kalilinux/kali-rolling`, que se apresentou como a versão 2026.4. A instalação completa em VirtualBox, com janelas, segue a documentação e não foi feita no nosso ambiente.

## Instalar com higiene

**Da imagem à máquina pronta**

```fluxo
VM com 2 CPUs, 4 GB e disco dinâmico
Placa em NAT, só para atualizar
Conta comum e senha própria
sudo apt update && sudo apt full-upgrade
Snapshot 01-kali-limpo
Placa na rede interna do laboratório
```

Desde 2020, o Kali não usa mais o root como conta padrão. As VMs **prontas** vêm com usuário `kali` e senha `kali`, que todo mundo conhece. Troque com `passwd` antes de qualquer outra coisa.

- [ ] Senha padrão trocada
- [ ] Trabalho feito com a conta comum, e `sudo` só quando preciso
- [ ] Nenhum serviço ligado sem motivo: confira com `ss -tln`
- [ ] Nenhuma conta pessoal conectada no navegador

## As gavetas da maleta

As ferramentas vêm em grupos chamados **metapacotes**. Alguns, do repositório:

| Metapacote | Para que serve a gaveta |
| --- | --- |
| `kali-tools-forensics` | Examinar discos e arquivos depois de um incidente |
| `kali-tools-reverse-engineering` | Entender o que um programa faz |
| `kali-tools-vulnerability` | Levantar falhas conhecidas |
| `kali-tools-web` | Avaliar aplicações web |
| `kali-tools-reporting` | Organizar achados e escrever o relatório |
| `kali-tools-identify`, `-protect`, `-detect`, `-respond`, `-recover` | Defesa, com os nomes das funções do NIST CSF |

A última linha surpreende muita gente: há gavetas inteiras para **defender**. Instale só o que for estudar. Uma simulação de instalação na 2026.4, só com o obrigatório, contou 1.315 pacotes para o `kali-linux-headless`, 1.681 para o `default` e 3.401 para o `everything`.

> [!nao] Levar o Kali para a rede da escola ou da empresa
>
> Só a presença dele pode disparar um alerta, e com razão. Sem autorização por escrito, não ligue. As [regras do laboratório](/conceitos/regras-do-laboratorio) valem antes de qualquer ferramenta.

> [!atencao] Você não precisa dele para aprender
>
> Quase todas essas ferramentas existem no Debian e no Ubuntu. Para este curso, um Linux comum resolve a maior parte. O Kali economiza tempo de quem já sabe **qual** ferramenta quer. Comece pelo problema, e não pela maleta.
