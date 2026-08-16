/**
 * Ajustes no form já criado (rode ESTA função — não rode preencher de novo).
 *
 * 1. No Apps Script do formulário, substitua o código por este arquivo
 * 2. Selecione ajustarFormularioMembros → Executar
 * 3. No editor do Forms, página 5: em Foto 1 e Foto 2, mude o tipo
 *    para "Upload de arquivo" (1 arquivo, só imagem, 10 MB)
 */
var FORM_ID = '1AkuUxTeKx_X3N4x10wHPh3NeSJx70BkXLtI5E1XIEkU';

var FOTO1_HELP =
  'Celular na vertical. Rosto visível, sozinho, SEM a moto, de preferência de colete. ' +
  'Manda o original do celular, não print do WhatsApp. ' +
  'Se não der para anexar, escreva “vou mandar no Zap” e envia no WhatsApp da sede com seu nome.';

var CIDADE_HELP =
  'Cidade onde você mora ou o capítulo em que está. Ex.: Rio das Ostras';

var FOTO2_HELP =
  'Celular deitado. A máquina inteira no quadro — rua, garagem ou rolê. ' +
  'Manda o original do celular, não print do WhatsApp. ' +
  'Se não der para anexar, escreva “vou mandar no Zap” e envia no WhatsApp da sede com seu nome.';

function getFormularioMembros_() {
  return FormApp.getActiveForm() || FormApp.openById(FORM_ID);
}

function ajustarFormularioMembros() {
  var form = getFormularioMembros_();
  var items = form.getItems();
  var cargoOk = false;
  var cidadeOk = false;
  var foto1Ok = false;
  var foto2Ok = false;

  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var title = item.getTitle();
    var type = item.getType();

    if (title === 'Cargo no clube' && type === FormApp.ItemType.MULTIPLE_CHOICE) {
      item.asMultipleChoiceItem().setRequired(true);
      cargoOk = true;
    }

    if (title === 'Cidade ou capítulo' && type === FormApp.ItemType.TEXT) {
      item.asTextItem().setHelpText(CIDADE_HELP).setRequired(true);
      cidadeOk = true;
    }

    if (title.indexOf('Foto 1') === 0) {
      setFotoHelp_(item, type, FOTO1_HELP);
      foto1Ok = true;
    }

    if (title.indexOf('Foto 2') === 0) {
      setFotoHelp_(item, type, FOTO2_HELP);
      foto2Ok = true;
    }
  }

  if (!cargoOk) throw new Error('Não achei a pergunta “Cargo no clube”.');
  if (!cidadeOk) throw new Error('Não achei a pergunta “Cidade ou capítulo”.');
  if (!foto1Ok || !foto2Ok) throw new Error('Não achei as perguntas de foto.');

  Logger.log('Ajustes aplicados: cargo obrigatório, descrição da cidade e textos das fotos.');
  Logger.log('Falta no editor: Foto 1 e Foto 2 → tipo Upload de arquivo (1 arquivo, imagem, 10 MB).');
}

function setFotoHelp_(item, type, help) {
  if (type === FormApp.ItemType.PARAGRAPH_TEXT) {
    item.asParagraphTextItem().setHelpText(help).setRequired(true);
    return;
  }
  if (type === FormApp.ItemType.TEXT) {
    item.asTextItem().setHelpText(help).setRequired(true);
    return;
  }
  item.setHelpText(help);
}

function preencherFormularioMembros() {
  var form = FormApp.getActiveForm();
  var criadoNovo = false;

  if (!form) {
    form = FormApp.create('Arcanjos de Aço: área de membros');
    criadoNovo = true;
  }

  form.setTitle('Arcanjos de Aço: área de membros');
  form.setDescription(
    'Material para a página de irmãos no site.\n\n' +
    'São 2 fotos + uns textos. Não precisa ficar literário — a gente edita depois.\n\n' +
    'Veja o modelo do perfil:\n' +
    'https://tofariasti.github.io/landing-arcanjos-de-aco/membros/modelo/'
  );
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(true);
  form.setProgressBar(true);
  form.setConfirmationMessage('Recebido, irmão. A gente monta o perfil e avisa.');
  form.setShowLinkToRespondAgain(true);

  var existentes = form.getItems();
  for (var i = existentes.length - 1; i >= 0; i--) {
    form.deleteItem(existentes[i]);
  }

  var anoVal = FormApp.createTextValidation()
    .setHelpText('Use só o ano, com 4 dígitos. Ex.: 2018')
    .requireTextMatchesPattern('^[12][0-9]{3}$')
    .build();

  form.addSectionHeaderItem()
    .setTitle('1. Quem é você');

  form.addTextItem()
    .setTitle('Nome no colete')
    .setHelpText('Como deve aparecer no site. Ex.: Fábio')
    .setRequired(true);

  form.addTextItem()
    .setTitle('WhatsApp')
    .setHelpText('Só para tirar dúvida da foto ou do texto. Ex.: 22 9xxxx-xxxx')
    .setRequired(true);

  var cargo = form.addMultipleChoiceItem();
  cargo.setTitle('Cargo no clube');
  cargo.setChoiceValues(['Fundador', 'Presidente', 'Vice', 'Tesoureiro', 'Irmão']);
  cargo.showOtherOption(true);
  cargo.setRequired(true);

  form.addTextItem()
    .setTitle('Cidade ou capítulo')
    .setHelpText(CIDADE_HELP)
    .setRequired(true);

  form.addTextItem()
    .setTitle('Ano em que entrou')
    .setHelpText('Só o ano. Ex.: 2018')
    .setValidation(anoVal)
    .setRequired(true);

  form.addPageBreakItem().setTitle('2. Sobre você');

  form.addParagraphTextItem()
    .setTitle('Texto curto sobre você no clube')
    .setHelpText('3 a 5 linhas. Como você chegou, o que representa no pelotão. Ex.: “Um dos primeiros a vestir o colete depois da fundação. Presença firme nos rolês longos.”')
    .setRequired(true);

  form.addTextItem()
    .setTitle('Apelido na estrada')
    .setHelpText('Como te chamam no rolê. Se não tiver, deixa em branco. Ex.: 883')
    .setRequired(false);

  form.addPageBreakItem().setTitle('3. Trilha e primeiro rolê');

  form.addTextItem()
    .setTitle('Artista da trilha')
    .setHelpText('Ex.: Lynyrd Skynyrd')
    .setRequired(false);

  form.addTextItem()
    .setTitle('Música')
    .setHelpText('Ex.: Free Bird')
    .setRequired(false);

  form.addTextItem()
    .setTitle('De onde saiu o primeiro rolê com o clube')
    .setHelpText('Ex.: Rio das Ostras')
    .setRequired(false);

  form.addTextItem()
    .setTitle('Para onde foi')
    .setHelpText('Ex.: Búzios')
    .setRequired(false);

  form.addTextItem()
    .setTitle('Ano desse rolê')
    .setHelpText('Ex.: 2018')
    .setValidation(anoVal)
    .setRequired(false);

  form.addPageBreakItem().setTitle('4. A máquina');

  form.addTextItem()
    .setTitle('Modelo da moto')
    .setHelpText('Ex.: Sportster 883')
    .setRequired(true);

  form.addTextItem()
    .setTitle('Ano do modelo')
    .setHelpText('Ano de fabricação. Ex.: 2012')
    .setValidation(anoVal)
    .setRequired(true);

  var estilo = form.addMultipleChoiceItem();
  estilo.setTitle('Estilo');
  estilo.setChoiceValues(['Custom', 'Clássica', 'Cruiser', 'Chopper', 'Touring']);
  estilo.showOtherOption(true);
  estilo.setRequired(true);

  form.addTextItem()
    .setTitle('Ano em que adquiriu')
    .setHelpText('Ex.: 2018')
    .setValidation(anoVal)
    .setRequired(false);

  form.addTextItem()
    .setTitle('Apelido da moto')
    .setHelpText('Ex.: 883, A Preta')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('História da moto')
    .setHelpText('Como ela entrou na sua vida, o que você mexeu nela, um rolê que marcou. 5 a 10 linhas.')
    .setRequired(true);

  form.addPageBreakItem().setTitle('5. Fotos');

  form.addSectionHeaderItem()
    .setTitle('Como tirar as fotos')
    .setHelpText(
      'Foto 1: você de FRENTE, sozinho, SEM a moto. Celular na vertical, rosto visível, de preferência de colete.\n\n' +
      'Foto 2: você COM a moto. Celular deitado, a máquina inteira no quadro.\n\n' +
      'Manda o original do celular, não print do WhatsApp.\n' +
      'Se o upload falhar (precisa estar logado no Google), manda as duas no Zap da sede com seu nome.'
    );

  form.addParagraphTextItem()
    .setTitle('Foto 1 — você de frente (sem a moto)')
    .setHelpText(FOTO1_HELP)
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Foto 2 — você com a moto')
    .setHelpText(FOTO2_HELP)
    .setRequired(true);

  form.addPageBreakItem().setTitle('6. Autorização');

  form.addCheckboxItem()
    .setTitle('Uso no site')
    .setHelpText('O perfil vai para o site público do Arcanjos de Aço MC.')
    .setChoiceValues(['Sim, autorizo o uso da foto e do texto no site público do Arcanjos de Aço MC'])
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Recado para quem for montar o perfil')
    .setHelpText('Algo que não queira publicado, ou se preferir a gente escrever o texto.')
    .setRequired(false);

  Logger.log('Formulário pronto.');
  Logger.log('Link para responder: ' + form.getPublishedUrl());
  Logger.log('Link para editar: ' + form.getEditUrl());
  if (criadoNovo) {
    Logger.log('Foi criado um formulário NOVO. Atualize /membros/form com o link publicado.');
  }
}
