// 2つのテストは、この順番で動くことを前提にしている
describe('setup.ts', () => {
  it('localStorage に書き込む', () => {
    localStorage.setItem('key', 'value')

    expect(localStorage.getItem('key')).toBe('value')
  })

  it('前のテストで書いた localStorage が、クリアされている', () => {
    expect(localStorage.getItem('key')).toBeNull()
  })
})
