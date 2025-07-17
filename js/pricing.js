///////////////////////
//// PRICING HOVER ////
///////////////////////

$('.pricing_block').on('mouseenter', function () {
  $('.pricing_block').not(this).css('opacity', '0.5');
});

$('.pricing_block').on('mouseleave', function () {
  $('.pricing_block').css('opacity', '1');
});
