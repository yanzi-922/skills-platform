export default {
  getProfile(data, done, error) {
    mm.ajax({
      url: '/api/user',
      data,
      dataType: 'json',
      success: done,
      error,
    });
  },
};
