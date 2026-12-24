import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { UserReferralCodesTable } from '../components/UserReferralCodes'

describe('UserReferralCodesTable', () => {
  it('lists entered codes and links each company to its referral page', () => {
    const html = renderToString(
      <UserReferralCodesTable
        referralCodes={[
          {
            referral_code_id: 14,
            referral_id: 6,
            company: 'Example Company',
            code: 'MY-CODE',
          },
        ]}
      />,
    )

    expect(html).toContain('Example Company')
    expect(html).toContain('href="/referrals/6"')
    expect(html).toContain('MY-CODE')
  })

  it('shows an empty state when the user has not entered codes', () => {
    const html = renderToString(<UserReferralCodesTable referralCodes={[]} />)

    expect(html).toContain('You have not entered any referral codes yet.')
  })
})
