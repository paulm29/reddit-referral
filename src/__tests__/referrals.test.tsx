import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ReferralTable } from '../components/ReferralTable'

describe('ReferralTable', () => {
  it('renders referral data in a table', () => {
    const html = renderToString(
      <ReferralTable
        referrals={[
          {
            referral_id: 7,
            name: 'First referral',
            description: 'A discount for new customers',
            code: 'WELCOME7',
          },
        ]}
      />,
    )

    expect(html).toContain('First referral')
    expect(html).toContain('A discount for new customers')
    expect(html).toContain('WELCOME7')
    expect(html).toContain('<td')
    expect(html).toContain('>7</td>')
  })

  it('shows an empty state when there are no referrals', () => {
    const html = renderToString(<ReferralTable referrals={[]} />)

    expect(html).toContain('No referrals are available yet.')
    expect(html).toContain('role="status"')
  })
})
