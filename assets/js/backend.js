'use strict';

(function($) {
  $(function() {
    $('.wpcvs_color').wpColorPicker();
    // Only show the "remove image" button when needed
    if ('' === $('#wpcvs_image').val()) {
      $('#wpcvs_remove_image').hide();
    }
  });

  $(document).on('click touch', '#wpcvs_upload_image', function(e) {
    // Uploading files
    var file_frame_tm;

    e.preventDefault();
    // If the media frame already exists, reopen it.
    if (file_frame_tm) {
      file_frame_tm.open();
      return;
    }
    // Create the media frame.
    file_frame_tm = wp.media.frames.downloadable_file = wp.media({
      title: 'Choose an image',
      button: {
        text: 'Use image',
      },
      multiple: false,
    });
    // When an image is selected, run a callback.
    file_frame_tm.on('select', function() {
      var attachment = file_frame_tm.state().
          get('selection').
          first().
          toJSON();
      $('#wpcvs_image').val(attachment.id);
      $('#wpcvs_image_thumbnail').
          find('img').
          attr('src', attachment.sizes.thumbnail.url);
      $('#wpcvs_remove_image').show();
    });
    // Finally, open the modal.
    file_frame_tm.open();
  });

  $(document).on('click touch', '#wpcvs_remove_image', function() {
    $('#wpcvs_image_thumbnail').
        find('img').
        attr('src', wpcvs_vars.placeholder_img);
    $('#wpcvs_image').val('');
    $('#wpcvs_remove_image').hide();
    return false;
  });
})(jQuery);