'use strict';

window.wpcvs = {};

(
    function(wpcvs, $) {
      wpcvs = wpcvs || {};

      $.extend(wpcvs, {
        Swatches: {
          init: function() {
            var $term = $('.wpcvs-term'),
                $active_term = $('.wpcvs-term:not(.wpcvs-disabled)');

            // load default value
            $term.each(function() {
              var $this = $(this),
                  term = $this.attr('data-term'),
                  attr = $this.closest('.wpcvs-terms').attr('data-attribute'),
                  $select_box = $this.closest('.wpcvs-terms').parent().
                      find('select#' + attr),
                  val = $select_box.val();

              if (val != '' && term == val) {
                $(this).addClass('wpcvs-selected').find('input[type="radio"]').
                    prop('checked', true);
              }
            });

            $active_term.unbind('click touch').on('click touch', function(e) {
              var $this = $(this),
                  term = $this.attr('data-term'),
                  title = $this.attr('title'),
                  attr = $this.closest('.wpcvs-terms').attr('data-attribute'),
                  $select_box = $this.closest('.wpcvs-terms').parent().
                      find('select#' + attr);

              if ($this.hasClass('wpcvs-disabled')) {
                return false;
              }

              if (!$this.hasClass('wpcvs-selected')) {
                $select_box.val(term).trigger('change');

                $this.closest('.wpcvs-terms').
                    find('.wpcvs-selected').
                    removeClass('wpcvs-selected').
                    find('input[type="radio"]').
                    prop('checked', false);

                $this.addClass('wpcvs-selected').
                    find('input[type="radio"]').
                    prop('checked', true);

                $(document).trigger('wpcvs_selected', [attr, term, title]);
              } else {
                if (wpcvs_vars.second_click === 'yes') {
                  // second click
                  $select_box.val('').trigger('change');

                  $this.closest('.wpcvs-terms').
                      find('.wpcvs-selected').
                      removeClass('wpcvs-selected').
                      find('input[type="radio"]').
                      prop('checked', false);

                  $(document).trigger('wpcvs_reset', [attr, term, title]);
                }
              }

              e.preventDefault();
            });

            $(document).on('woocommerce_update_variation_values',
                function(e) {
                  $(e['target']).find('select').each(function() {
                    var $this = $(this);
                    var $terms = $this.parent().parent().find('.wpcvs-terms');

                    $terms.find('.wpcvs-term').
                        removeClass('wpcvs-enabled').
                        addClass('wpcvs-disabled');

                    $this.find('option.enabled').each(function() {
                      var val = $(this).val();

                      $terms.find(
                          '.wpcvs-term[data-term="' + val + '"]').
                          removeClass('wpcvs-disabled').
                          addClass('wpcvs-enabled');
                    });
                  });
                });

            $(document).on('reset_data', function(e) {
              $(document).trigger('wpcvs_reset');
              var $this = $(e['target']);

              $this.find('.wpcvs-selected').
                  removeClass('wpcvs-selected').
                  find('input[type="radio"]').
                  prop('checked', false);

              $this.find('select').each(function() {
                var attr = $(this).attr('id');
                var title = $(this).find('option:selected').text();
                var term = $(this).val();

                if (term != '') {
                  $(this).parent().parent().
                      find('.wpcvs-term[data-term="' + term + '"]').
                      addClass('wpcvs-selected').find('input[type="radio"]').
                      prop('checked', true);

                  $(document).
                      trigger('wpcvs_reset', [attr, term, title]);
                }
              });
            });
          },
        },
      });
    }
).apply(this, [window.wpcvs, jQuery]);

(
    function(wpcvs, $) {
      $(document).on('wc_variation_form', function() {
        if (typeof wpcvs.Swatches !== 'undefined') {
          wpcvs.Swatches.init();
        }
      });

      $(document).on('found_variation', function(e, t) {
        if ($(e['target']).closest('.wpcvs_archive').length &&
            $(e['target']).closest(wpcvs_vars.archive_product).length) {
          var $product = $(e['target']).closest(wpcvs_vars.archive_product);
          var $atc = $product.find(wpcvs_vars.archive_atc);
          var $atc_text = $product.find(wpcvs_vars.archive_atc_text);
          var $image = $product.find(wpcvs_vars.archive_image);
          var $price = $product.find('.price');

          if ($atc.length) {
            // add to cart button
            var href = $atc.attr('href');

            if ($atc.attr('data-href') == undefined) {
              $atc.attr('data-href', href);
            }

            href = $atc.attr('data-href');

            $atc.addClass('ajax_add_to_cart').
                attr('data-product_id', t['variation_id']).
                attr('data-product_sku', t['sku']).
                attr('href', href + '?add-to-cart=' + t['variation_id']);

            if (!t['is_purchasable'] || !t['is_in_stock']) {
              $atc.addClass('disabled wc-variation-is-unavailable');
            } else {
              $atc.removeClass('disabled wc-variation-is-unavailable');
            }
          }

          if ($atc_text.length) {
            // add to cart button text
            $atc_text.text(wpcvs_vars.add_to_cart);
          }

          if ($image.length) {
            // product image
            if ($image.attr('data-src') == undefined) {
              $image.attr('data-src', $image.attr('src'));
            }

            if ($image.attr('data-srcset') == undefined) {
              $image.attr('data-srcset', $image.attr('srcset'));
            }

            if ($image.attr('data-sizes') == undefined) {
              $image.attr('data-sizes', $image.attr('sizes'));
            }

            if (t['image']['wpcvs_src'] != undefined &&
                t['image']['wpcvs_src'] != '') {
              $image.attr('src', t['image']['wpcvs_src']);
            }

            if (t['image']['wpcvs_srcset'] != undefined &&
                t['image']['wpcvs_srcset'] != '') {
              $image.attr('srcset', t['image']['wpcvs_srcset']);
            } else {
              $image.attr('srcset', '');
            }

            if (t['image']['wpcvs_sizes'] != undefined &&
                t['image']['wpcvs_sizes'] != '') {
              $image.attr('sizes', t['image']['wpcvs_sizes']);
            } else {
              $image.attr('sizes', '');
            }
          }

          if ($price.length) {
            // product price
            if ($price.attr('data-price') == undefined) {
              $price.attr('data-price', $price.html());
            }

            if (t['price_html']) {
              $price.html(t['price_html']);
            }
          }

          $(document).trigger('wpcvs_archive_found_variation', [t]);
        }
      });

      $(document).on('reset_data', function(e) {
        if ($(e['target']).closest('.wpcvs_archive').length &&
            $(e['target']).closest(wpcvs_vars.archive_product).length) {
          var $product = $(e['target']).closest(wpcvs_vars.archive_product);
          var $atc = $product.find(wpcvs_vars.archive_atc);
          var $atc_text = $product.find(wpcvs_vars.archive_atc_text);
          var $image = $product.find(wpcvs_vars.archive_image);
          var $price = $product.find('.price');

          if ($atc.length) {
            // add to cart button
            var href = $atc.attr('data-href');

            $atc.removeClass(
                'ajax_add_to_cart disabled wc-variation-is-unavailable').
                attr('data-product_id', '').
                attr('data-product_sku', '').
                attr('href', href);
          }

          if ($atc_text.length) {
            // add to cart button text
            $atc_text.text(wpcvs_vars.select_options);
          }

          if ($image.length) {
            // product image
            $image.attr('src', $image.attr('data-src'));
            $image.attr('srcset', $image.attr('data-srcset'));
            $image.attr('sizes', $image.attr('data-sizes'));
          }

          if ($price.length) {
            // product price
            $price.html($price.attr('data-price'));
          }

          $(document).trigger('wpcvs_archive_reset_data');
        }
      });
    }
).apply(this, [window.wpcvs, jQuery]);