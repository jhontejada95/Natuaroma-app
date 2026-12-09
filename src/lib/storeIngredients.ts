// Relaciones editoriales basadas en CATALOGO-PRODUCTOS.json y las precisiones de Jhon.
export const ingredients = [
  { slug: 'eucalipto', name: 'Eucalipto', productSlugs: ['ambientador-siete-yerbas', 'aceite-esencial-eucalipto'], paragraphs: [
    'El eucalipto es un árbol de hojas aromáticas. En la colección aparece como aceite esencial y como una de las plantas de la mezcla Siete Yerbas; su carácter vegetal conecta con el paisaje de montaña.',
    'Su perfil es verde, fresco y de acento alcanforado. En aromaterapia ambiental se usa en difusores para dar una nota definida a una habitación; también puede formar parte del aroma de un espacio de trabajo o de una rutina en casa.',
    'Puedes explorarlo en el aceite esencial de eucalipto o en el ambientador Siete Yerbas. Revisa siempre la etiqueta de cada producto antes de usarlo.'
  ] },
  { slug: 'lavanda', name: 'Lavanda', productSlugs: ['aceite-esencial-lavanda'], paragraphs: [
    'La lavanda es una planta de flores pequeñas y tallos aromáticos, apreciada por su lugar en la perfumería botánica. En Natuaroma tiene una referencia propia: el aceite esencial de lavanda.',
    'Su aroma combina un lado floral con matices herbales suaves. En aromaterapia ambiental se incorpora al difusor para perfumar una habitación con una nota discreta; en la vida diaria acompaña momentos de lectura o el inicio de la tarde.',
    'Si te atraen los perfiles florales, conoce su ficha y sigue las indicaciones de la etiqueta para la cantidad y la forma de uso.'
  ] },
  { slug: 'romero', name: 'Romero', productSlugs: ['aceite-esencial-romero', 'shampoo-romero'], paragraphs: [
    'El romero es un arbusto mediterráneo de hojas finas y muy aromáticas. Su presencia en la colección va del aceite esencial al shampoo de romero.',
    'Tiene un perfil herbal, verde y ligeramente amaderado. En aromaterapia ambiental, unas gotas del aceite en un difusor aportan una nota botánica al espacio; en la vida diaria, el shampoo lleva ese carácter al gesto cotidiano del baño.',
    'Cada presentación tiene un uso distinto. Consulta la etiqueta del aceite y la del shampoo antes de incorporarlos a tu rutina.'
  ] },
  { slug: 'cipres', name: 'Ciprés', productSlugs: ['ambientador-siete-yerbas', 'aceite-esencial-cipres'], paragraphs: [
    'El ciprés es una conífera de follaje compacto y aroma reconocible. En Natuaroma aparece en el aceite esencial de ciprés y en la composición del ambientador Siete Yerbas.',
    'Su perfil es verde, resinoso y de matiz amaderado. En aromaterapia ambiental puede usarse para construir una atmósfera de bosque en el difusor; en casa, su nota también se percibe dentro de la mezcla del ambientador.',
    'Elige entre la expresión individual del aceite y la combinación del ambientador. Sigue la etiqueta correspondiente para cada uso.'
  ] },
  { slug: 'menta', name: 'Menta piperita', productSlugs: ['aceite-esencial-menta'], paragraphs: [
    'La menta piperita pertenece a la familia de las plantas aromáticas de hoja. La referencia asociada en la colección es el aceite esencial de menta.',
    'Su aroma es nítido, fresco y vegetal, con una salida intensa. En aromaterapia ambiental se utiliza en pequeñas cantidades en el difusor para perfumar un espacio; también puede ser una elección para el estudio o una habitación durante el día.',
    'Conoce la presentación del aceite esencial y respeta las cantidades y precauciones indicadas en su etiqueta.'
  ] },
  { slug: 'limoncillo', name: 'Limoncillo', productSlugs: ['ambientador-siete-yerbas', 'ciclobacter', 'aromatica-limoncillo'], paragraphs: [
    'El limoncillo es una gramínea de hojas largas y aroma cítrico. En el catálogo aparece en el ambientador Siete Yerbas, Ciclobacter y la aromática orgánica de limoncillo con panela.',
    'Su perfil mezcla limón fresco y un fondo verde. En aromaterapia ambiental aporta una nota luminosa a mezclas para el espacio; en la vida diaria aparece en formatos diferentes, desde un ambientador hasta una bebida aromática.',
    'Cada producto tiene su propia finalidad y modo de uso. Consulta la ficha y la etiqueta de la referencia que elijas.'
  ] },
] as const

export const ingredientImage = (slug: string, compact = false) => `/ingredientes/${slug}${compact ? '-800' : ''}.webp`

