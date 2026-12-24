import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ReferralDetails } from '../components/ReferralDetails'
import { ReferralTable } from '../components/ReferralTable'

const referral = {
  referral_id: 7,
  company: 'Example Company',
  title: 'Welcome offer',
  description: 'A discount for new customers',
  instructions: 'Use code WELCOME7 at checkout.',
  offer_url: 'https://example.com/offers/welcome',
  code: 'WELCOME7',
}

describe('ReferralTable', () => {
  it('renders referral data in a table', () => {
    const html = renderToString(<ReferralTable referrals={[referral]} />)

    expect(html).toContain('Example Company')
    expect(html).toContain('Welcome offer')
    expect(html).toContain('A discount for new customers')
    expect(html).toContain('WELCOME7')
    expect(html).toContain('href="/referrals/7"')
    expect(html).toContain('<td')
    expect(html).toContain('>7</a>')
  })

  it('shows an empty state when there are no referrals', () => {
    const html = renderToString(<ReferralTable referrals={[]} />)

    expect(html).toContain('No referrals are available yet.')
    expect(html).toContain('role="status"')
  })
})

describe('ReferralDetails', () => {
  it('renders the complete details for a referral', () => {
    const html = renderToString(<ReferralDetails referral={referral} />)

    expect(html).toContain('Welcome offer')
    expect(html).toContain('Example Company')
    expect(html).toContain('Use code WELCOME7 at checkout.')
    expect(html).toContain('https://example.com/offers/welcome')
    expect(html).toContain('WELCOME7')
  })

  it('shows fallback text when optional referral details are missing', () => {
    const html = renderToString(
      <ReferralDetails
        referral={{
          ...referral,
          instructions: null,
          offer_url: null,
        }}
      />,
    )

    expect(html).toContain('No instructions provided.')
    expect(html).toContain('No offer URL provided.')
  })
})
