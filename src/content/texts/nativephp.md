> [!definicao]
>
> **NativePHP** é um projeto que empacota uma aplicação Laravel como programa de computador ou de celular. O próprio PHP vai dentro do pacote, então quem usa não instala nada nem precisa de servidor.

> [!analogia] O circo itinerante
>
> O teatro fica parado, e o público vai até ele. O circo leva **lona, palco e luz no caminhão** e se monta em qualquer cidade, até onde não há teatro nem energia. Em troca, tudo o que ele usa tem de caber no caminhão, e consertar algo exige alcançar a estrada.

```animacao
circo-itinerante-php
```

:::nota
Este artigo segue a documentação do projeto, lida em dezembro de 2026. Nada aqui foi compilado: seriam necessários Android Studio, um Mac com Xcode ou uma tela de verdade. Confira a página oficial antes de começar.
:::

## São dois produtos

| | Computador | Celular |
| --- | --- | --- |
| Pacote | `nativephp/desktop`, versão 2 | `nativephp/mobile`, versão 4 |
| Funciona em | Windows, macOS e Linux | Android e iOS |
| A tela | páginas web em uma janela | web, ou componentes nativos escritos em Blade |
| Por baixo | uma casca com navegador embutido | uma casca em Kotlin ou Swift com o PHP dentro |

A versão 3 para computador, com janelas nativas, estava em teste e só para Mac.

## Como fica o código

Instala-se em um projeto Laravel que já existe:

```bash
composer require nativephp/desktop
php artisan native:install
php artisan native:run
```

E abre-se uma janela, com um atalho no menu:

```php
use Native\Desktop\Facades\Notification;
use Native\Desktop\Facades\Window;

class NativeAppServiceProvider
{
    public function boot(): void
    {
        Window::open()
            ->title('Balcão do Nino')
            ->width(900)
            ->height(650);
    }
}

// em qualquer lugar do sistema
Notification::title('Pedido 71')->message('Pronto para entrega')->show();
```

As rotas, o Blade, o Livewire e o Eloquent funcionam como sempre. O banco é **SQLite**, um arquivo no aparelho da pessoa. No celular há recursos como câmera, biometria e avisos, cada um com a sua permissão.

## O que muda na cabeça

**Não há um servidor, há mil cópias.** Cada pessoa tem o seu banco e a sua versão. Um erro publicado não se corrige em um minuto: a pessoa precisa atualizar, e nas lojas de celular há uma revisão no meio.

**As migrações rodam na casa do usuário**, sobre dados que você nunca viu, e talvez pulando três versões.

**O código está nas mãos dele.**

:::perigo
Nenhum segredo pode ir no pacote: chave de API, senha de banco, credencial de e-mail. Tudo pode ser extraído. O aplicativo fala com uma **API sua**, com o login da pessoa, e é a API que guarda os segredos.
:::

**A internet cai.** Se os dados são compartilhados entre aparelhos, é preciso sincronizar, e decidir quem ganha quando dois mudam a mesma coisa. É a parte mais difícil, e nenhum framework a resolve por você.

## O que é preciso ter

- **Android**: Android Studio e o SDK, em qualquer sistema.
- **iOS**: um Mac com Xcode, e uma conta paga de desenvolvedor da Apple para publicar.
- **Windows e macOS**: um certificado para **assinar** o programa. Sem ele, o sistema mostra um aviso assustador a quem instala.

## É o caminho certo?

```ramos
O que você precisa entregar?
Um site que abre bem no celular | um site responsivo, talvez instalável (PWA)
Ferramenta interna, equipe só de PHP | NativePHP é um bom candidato
Precisa funcionar sem internet no balcão | NativePHP para computador
Aplicativo que é o produto principal | Flutter, React Native ou nativo
Jogo, vídeo, animação pesada | nativo
```

**PWA** é um site que pode ser instalado na tela inicial e guardar páginas para uso sem rede. Custa quase nada e resolve muitos casos. Teste essa ideia **antes**.

## Experimentar com pouco risco

- [ ] Uma ferramenta interna, para cinco pessoas.
- [ ] Um recurso que só o aplicativo dá: impressora, câmera, uso sem rede.
- [ ] Gerar o pacote e instalá-lo em um aparelho comum **na primeira semana**. É onde aparecem as surpresas.
- [ ] Ver o tamanho do pacote e o tempo de abertura.
- [ ] Decidir como as atualizações chegam.

> [!nao] Projeto novo muda rápido
>
> A versão para celular foi da primeira à quarta em pouco mais de um ano. É bom sinal de vida e um custo de manutenção. Fixe a versão, leia as notas e reserve tempo para atualizar.

> [!atencao] O que fica
>
> Laravel dentro de um aplicativo, com o PHP na bagagem. Ótimo para ferramenta interna de equipe PHP. Sem segredos no pacote, e com um plano para atualizar e sincronizar.
