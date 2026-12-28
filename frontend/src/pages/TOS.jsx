const Terms = () => {
    const sectionHeadingClass =
        "group relative flex items-center justify-center text-center gap-2 text-xl sm:text-2xl font-bold text-amber-300 font-kiwi-soda tracking-wide scroll-mt-24 pb-3 mb-4 border-b border-amber-300/30"
    const subHeadingClass =
        "group flex items-center gap-2 text-base sm:text-lg font-bold text-amber-300 scroll-mt-24 mt-4 mb-1.5"
    const anchorClass =
        "text-amber-300/0 group-hover:text-amber-300/70 focus:text-amber-300 transition text-sm no-underline"
    const linkClass =
        "text-amber-300 hover:text-amber-200 underline underline-offset-2 decoration-amber-300/60 transition"
    const listClass =
        "list-disc pl-5 sm:pl-6 space-y-2 text-gray-100/95 leading-relaxed marker:text-amber-300/80"
    const cardClass =
        "bg-wizard-purple border border-amber-300 rounded-xl p-5 sm:p-7 shadow-[0_0_0_1px_rgba(251,191,36,0.08)]"

    const tocItems = [
        { href: "#interpretation-and-definitions", label: "1. Interpretation" },
        { href: "#acknowledgement", label: "2. Acknowledgement" },
        { href: "#intellectual-property", label: "3. Intellectual Property" },
        { href: "#your-feedback-to-us", label: "4. Feedback" },
        { href: "#links-to-other-websites", label: "5. External Links" },
        { href: "#prohibited-uses", label: "6. Prohibited Uses" },
        { href: "#termination", label: "7. Termination" },
        { href: "#limitation-of-liability", label: "8. Liability" },
        { href: "#as-is-and-as-available-disclaimer", label: "9. Disclaimer" },
        { href: "#governing-law", label: "10. Governing Law" },
        { href: "#disputes-resolution", label: "11. Disputes" },
        { href: "#for-european-union-eu-users", label: "12. EU Users" },
        { href: "#united-states-legal-compliance", label: "13. US Compliance" },
        { href: "#severability-and-waiver", label: "14. Severability" },
        { href: "#translation-interpretation", label: "15. Translation" },
        {
            href: "#changes-to-these-terms-and-conditions",
            label: "16. Changes",
        },
        { href: "#contact-us", label: "17. Contact" },
    ]

    return (
        <div
            id="top"
            className="mx-auto max-w-4xl w-full flex-1 px-3 sm:px-6 py-6 sm:py-8 flex flex-col gap-5 text-white"
        >
            {/* Hero */}
            <header
                className={`${cardClass} text-center flex flex-col items-center gap-2.5`}
            >
                <span className="text-xs uppercase tracking-[0.2em] text-amber-300/85 font-bold">
                    Wizarena Legal
                </span>
                <h1 className="text-3xl sm:text-5xl font-bold text-white font-kiwi-soda">
                    Terms and Conditions
                </h1>
                <p className="text-sm text-gray-200">
                    Last updated:{" "}
                    <time dateTime="2026-12-21" className="text-amber-200">
                        21 December 2026
                    </time>
                </p>
                <p className="text-sm sm:text-base text-gray-100 max-w-2xl mt-1 leading-relaxed">
                    Please read these terms and conditions carefully before
                    using Our Service.
                </p>
            </header>

            {/* Quick Jump TOC */}
            <nav aria-label="Contents" className={cardClass}>
                <h2 className="text-xs uppercase tracking-[0.18em] text-amber-300 font-bold text-center mb-3">
                    Contents
                </h2>
                <ul className="flex flex-wrap justify-center gap-2">
                    {tocItems.map((item) => (
                        <li key={item.href}>
                            <a
                                href={item.href}
                                className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm text-amber-200 bg-black/30 border border-amber-300/35 hover:border-amber-300 hover:bg-amber-300/15 transition"
                            >
                                {item.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Sections */}
            <div className="flex flex-col gap-4 text-sm sm:text-base text-gray-100 leading-relaxed">
                <section className={cardClass}>
                    <h2
                        id="interpretation-and-definitions"
                        className={sectionHeadingClass}
                    >
                        1. Interpretation and Definitions
                        <a
                            className={anchorClass}
                            href="#interpretation-and-definitions"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <h3 className={subHeadingClass}>Interpretation</h3>
                    <p>
                        The words whose initial letters are capitalised have
                        meanings defined under the following conditions. The
                        following definitions shall have the same meaning
                        regardless of whether they appear in singular or in
                        plural.
                    </p>
                    <h3 className={subHeadingClass}>Definitions</h3>
                    <p className="mb-2">
                        For the purposes of these Terms and Conditions:
                    </p>
                    <ul className={listClass}>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Affiliate
                                </strong>{" "}
                                means an entity that controls, is controlled by,
                                or is under common control with a party, where
                                &quot;control&quot; means ownership of 50% or
                                more of the shares, equity interest or other
                                securities entitled to vote for election of
                                directors or other managing authority.
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Country
                                </strong>{" "}
                                refers to: France.
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Company
                                </strong>{" "}
                                (referred to as either &quot;the Company&quot;,
                                &quot;We&quot;, &quot;Us&quot; or
                                &quot;Our&quot; in these Terms and Conditions)
                                refers to Wizarena.
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Device
                                </strong>{" "}
                                means any device that can access the Service
                                such as a computer, a cell phone or a digital
                                tablet.
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Feedback
                                </strong>{" "}
                                means feedback, innovations or suggestions sent
                                by You regarding the attributes, performance or
                                features of our Service.
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Service
                                </strong>{" "}
                                refers to the Website.
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Terms and Conditions
                                </strong>{" "}
                                (also referred to as &quot;Terms&quot;) means
                                these Terms and Conditions, including any
                                documents expressly incorporated by reference,
                                which govern Your access to and use of the
                                Service and form the entire agreement between
                                You and the Company regarding the Service. These
                                Terms and Conditions have been created with the
                                help of the{" "}
                                <a
                                    href="https://www.termsfeed.com/terms-conditions-generator/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={linkClass}
                                >
                                    Terms and Conditions Generator
                                </a>
                                .
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Third-Party Social Media Service
                                </strong>{" "}
                                means any services or content (including data,
                                information, products or services) provided by a
                                third party that is displayed, included, made
                                available, or linked to through the Service.
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">
                                    Website
                                </strong>{" "}
                                refers to Wizarena, accessible from{" "}
                                <a
                                    href="https://wizarena.raoul1808.dev"
                                    rel="external nofollow noopener noreferrer"
                                    target="_blank"
                                    className={linkClass}
                                >
                                    https://wizarena.raoul1808.dev
                                </a>
                                .
                            </p>
                        </li>
                        <li>
                            <p>
                                <strong className="text-amber-200">You</strong>{" "}
                                means the individual accessing or using the
                                Service, or the company, or other legal entity
                                on behalf of which such individual is accessing
                                or using the Service, as applicable.
                            </p>
                        </li>
                    </ul>
                </section>

                <section className={cardClass}>
                    <h2 id="acknowledgement" className={sectionHeadingClass}>
                        2. Acknowledgement
                        <a
                            className={anchorClass}
                            href="#acknowledgement"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <div className="space-y-3">
                        <p>
                            These are the Terms and Conditions governing the use
                            of this Service and the agreement between You and
                            the Company. These Terms and Conditions set out the
                            rights and obligations of all users regarding the
                            use of the Service.
                        </p>
                        <p>
                            Your access to and use of the Service is conditioned
                            on Your acceptance of and compliance with these
                            Terms and Conditions. These Terms and Conditions
                            apply to all visitors, users and others who access
                            or use the Service.
                        </p>
                        <p>
                            By accessing or using the Service You agree to be
                            bound by these Terms and Conditions. If You disagree
                            with any part of these Terms and Conditions then You
                            may not access the Service.
                        </p>
                        <p>
                            You represent that you are over the age of 18. The
                            Company does not permit those under 18 to use the
                            Service.
                        </p>
                        <p>
                            Your access to and use of the Service is also
                            subject to Our Privacy Policy, which describes how
                            We collect, use, and disclose personal information.
                            Please read Our Privacy Policy carefully before
                            using Our Service.
                        </p>
                    </div>
                </section>

                <section className={cardClass}>
                    <h2
                        id="intellectual-property"
                        className={sectionHeadingClass}
                    >
                        3. Intellectual Property
                        <a
                            className={anchorClass}
                            href="#intellectual-property"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <div className="space-y-3">
                        <p>
                            The Service and its original content (excluding
                            Content provided by You or other users), features
                            and functionality are and will remain the exclusive
                            property of the Company and its licensors.
                        </p>
                        <p>
                            The Service is protected by copyright, trademark,
                            and other laws of both the Country and foreign
                            countries.
                        </p>
                        <p>
                            Our trademarks and trade dress may not be used in
                            connection with any product or service without the
                            prior written consent of the Company.
                        </p>
                    </div>
                </section>

                <section className={cardClass}>
                    <h2
                        id="your-feedback-to-us"
                        className={sectionHeadingClass}
                    >
                        4. Your Feedback to Us
                        <a
                            className={anchorClass}
                            href="#your-feedback-to-us"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p>
                        You assign all rights, title and interest in any
                        Feedback You provide the Company. If for any reason such
                        assignment is ineffective, You agree to grant the
                        Company a non-exclusive, perpetual, irrevocable, royalty
                        free, worldwide right and licence to use, reproduce,
                        disclose, sub-license, distribute, modify and exploit
                        such Feedback without restriction.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2
                        id="links-to-other-websites"
                        className={sectionHeadingClass}
                    >
                        5. Links to Other Websites
                        <a
                            className={anchorClass}
                            href="#links-to-other-websites"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <div className="space-y-3">
                        <p>
                            Our Service may contain links to third-party
                            websites or services that are not owned or
                            controlled by the Company.
                        </p>
                        <p>
                            The Company has no control over, and assumes no
                            responsibility for, the content, privacy policies,
                            or practices of any third-party websites or
                            services. You further acknowledge and agree that the
                            Company shall not be responsible or liable, directly
                            or indirectly, for any damage or loss caused or
                            alleged to be caused by or in connection with the
                            use of or reliance on any such content, goods or
                            services available on or through any such websites
                            or services.
                        </p>
                        <p>
                            We strongly advise You to read the terms and
                            conditions and privacy policies of any third-party
                            websites or services that You visit.
                        </p>
                    </div>
                    <h3
                        id="links-from-a-third-party-social-media-service"
                        className={subHeadingClass}
                    >
                        5.1 Links from a Third-Party Social Media Service
                        <a
                            className={anchorClass}
                            href="#links-from-a-third-party-social-media-service"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h3>
                    <div className="space-y-3">
                        <p>
                            The Service may display, include, make available, or
                            link to content or services provided by a
                            Third-Party Social Media Service. A Third-Party
                            Social Media Service is not owned or controlled by
                            the Company, and the Company does not endorse or
                            assume responsibility for any Third-Party Social
                            Media Service.
                        </p>
                        <p>
                            You acknowledge and agree that the Company shall not
                            be responsible or liable, directly or indirectly,
                            for any damage or loss caused or alleged to be
                            caused by or in connection with Your access to or
                            use of any Third-Party Social Media Service,
                            including any content, goods, or services made
                            available through them. Your use of any Third-Party
                            Social Media Service is governed by that Third-Party
                            Social Media Service&apos;s terms and privacy
                            policies.
                        </p>
                    </div>
                </section>

                <section className={cardClass}>
                    <h2 id="prohibited-uses" className={sectionHeadingClass}>
                        6. Prohibited Uses
                        <a
                            className={anchorClass}
                            href="#prohibited-uses"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p className="mb-2">
                        You may use the Service only for lawful purposes and in
                        accordance with these Terms. You agree not to:
                    </p>
                    <ul className={listClass}>
                        <li>
                            Use the Service in any way that breaks any
                            applicable local, national or international law or
                            regulation.
                        </li>
                        <li>
                            Send, or arrange the sending of, spam or any other
                            unsolicited advertising or promotional material
                            through the Service.
                        </li>
                        <li>
                            Use any robot, spider, scraper or other automated
                            means to access the Service, or to collect content
                            or data from it, without Our prior written
                            permission.
                        </li>
                        <li>
                            Reverse engineer, decompile, disassemble or
                            otherwise attempt to derive the source code of the
                            Service or of any software that forms part of it,
                            except to the extent that applicable law expressly
                            permits it despite this restriction.
                        </li>
                        <li>
                            Attempt to gain unauthorised access to, interfere
                            with, damage or disrupt any part of the Service, the
                            servers on which it is stored, or any server,
                            computer or database connected to it, or circumvent
                            any security or access-control measure of the
                            Service.
                        </li>
                        <li>
                            Overload the Service, including through a
                            denial-of-service attack.
                        </li>
                        <li>
                            Introduce viruses, trojan horses, worms, logic bombs
                            or other material that is malicious or
                            technologically harmful.
                        </li>
                        <li>
                            Impersonate or attempt to impersonate the Company,
                            an employee of the Company, another user or any
                            other person or entity.
                        </li>
                        <li>
                            Harass, abuse, threaten or harm another person
                            through the Service.
                        </li>
                        <li>
                            Copy, resell or sublicense access to the Service, or
                            use the Service to build a competing product or
                            service, without Our prior written permission.
                        </li>
                    </ul>
                    <p className="mt-3">
                        If You breach this section, We may suspend or terminate
                        Your access to the Service, remove any content involved,
                        and report the breach to the relevant law enforcement
                        authorities.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2 id="termination" className={sectionHeadingClass}>
                        7. Termination
                        <a
                            className={anchorClass}
                            href="#termination"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <div className="space-y-3">
                        <p>
                            We may terminate or suspend Your access immediately,
                            without prior notice or liability, for any reason
                            whatsoever, including without limitation if You
                            breach these Terms and Conditions.
                        </p>
                        <p>
                            Upon termination, Your right to use the Service will
                            cease immediately.
                        </p>
                    </div>
                </section>

                <section className={cardClass}>
                    <h2
                        id="limitation-of-liability"
                        className={sectionHeadingClass}
                    >
                        8. Limitation of Liability
                        <a
                            className={anchorClass}
                            href="#limitation-of-liability"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <div className="space-y-3">
                        <p>
                            Notwithstanding any damages that You might incur,
                            the entire liability of the Company and any of its
                            suppliers under any provision of these Terms and
                            Your exclusive remedy for all of the foregoing shall
                            be limited to the amount actually paid by You
                            through the Service or €100.00 if You haven&apos;t
                            purchased anything through the Service.
                        </p>
                        <p>
                            To the maximum extent permitted by applicable law,
                            in no event shall the Company or its suppliers be
                            liable for any special, incidental, indirect, or
                            consequential damages whatsoever (including, but not
                            limited to, damages for loss of profits, loss of
                            data or other information, for business
                            interruption, for personal injury, loss of privacy
                            arising out of or in any way related to the use of
                            or inability to use the Service, third-party
                            software and/or third-party hardware used with the
                            Service, or otherwise in connection with any
                            provision of these Terms), even if the Company or
                            any supplier has been advised of the possibility of
                            such damages and even if the remedy fails of its
                            essential purpose.
                        </p>
                        <p>
                            Some states do not allow the exclusion of implied
                            warranties or limitation of liability for incidental
                            or consequential damages, which means that some of
                            the above limitations may not apply. In these
                            states, each party&apos;s liability will be limited
                            to the greatest extent permitted by law.
                        </p>
                    </div>
                </section>

                <section className={cardClass}>
                    <h2
                        id="as-is-and-as-available-disclaimer"
                        className={sectionHeadingClass}
                    >
                        9. &quot;AS IS&quot; and &quot;AS AVAILABLE&quot;
                        Disclaimer
                        <a
                            className={anchorClass}
                            href="#as-is-and-as-available-disclaimer"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <div className="space-y-3">
                        <p>
                            The Service is provided to You &quot;AS IS&quot; and
                            &quot;AS AVAILABLE&quot; and with all faults and
                            defects without warranty of any kind. To the maximum
                            extent permitted under applicable law, the Company,
                            on its own behalf and on behalf of its Affiliates
                            and its and their respective licensors and service
                            providers, expressly disclaims all warranties,
                            whether express, implied, statutory or otherwise,
                            with respect to the Service, including all implied
                            warranties of merchantability, fitness for a
                            particular purpose, title and non-infringement, and
                            warranties that may arise out of course of dealing,
                            course of performance, usage or trade practice.
                            Without limitation to the foregoing, the Company
                            provides no warranty or undertaking, and makes no
                            representation of any kind that the Service will
                            meet Your requirements, achieve any intended
                            results, be compatible or work with any other
                            software, applications, systems or services, operate
                            without interruption, meet any performance or
                            reliability standards or be error free or that any
                            errors or defects can or will be corrected.
                        </p>
                        <p>
                            Without limiting the foregoing, neither the Company
                            nor any of the company&apos;s provider makes any
                            representation or warranty of any kind, express or
                            implied: (i) as to the operation or availability of
                            the Service, or the information, content, and
                            materials or products included thereon; (ii) that
                            the Service will be uninterrupted or error-free;
                            (iii) as to the accuracy, reliability, or currency
                            of any information or content provided through the
                            Service; or (iv) that the Service, its servers, the
                            content, or e-mails sent from or on behalf of the
                            Company are free of viruses, scripts, trojan horses,
                            worms, malware, timebombs or other harmful
                            components.
                        </p>
                        <p>
                            Some jurisdictions do not allow the exclusion of
                            certain types of warranties or limitations on
                            applicable statutory rights of a consumer, so some
                            or all of the above exclusions and limitations may
                            not apply to You. But in such a case the exclusions
                            and limitations set forth in this section shall be
                            applied to the greatest extent enforceable under
                            applicable law.
                        </p>
                    </div>
                </section>

                <section className={cardClass}>
                    <h2 id="governing-law" className={sectionHeadingClass}>
                        10. Governing Law
                        <a
                            className={anchorClass}
                            href="#governing-law"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p>
                        The laws of the Country, excluding its conflicts of law
                        rules, shall govern these Terms and Your use of the
                        Service.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2
                        id="disputes-resolution"
                        className={sectionHeadingClass}
                    >
                        11. Disputes Resolution
                        <a
                            className={anchorClass}
                            href="#disputes-resolution"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p>
                        If You have any concern or dispute about the Service,
                        You agree to first try to resolve the dispute informally
                        by contacting the Company.
                    </p>
                    <h3 id="courts" className={subHeadingClass}>
                        11.1 Courts
                        <a
                            className={anchorClass}
                            href="#courts"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h3>
                    <p>
                        If a dispute is not resolved informally, the courts of
                        the Country have exclusive jurisdiction over any dispute
                        arising out of or relating to these Terms or the
                        Service. If You are a consumer, this does not take away
                        any right You have under the law of the country where
                        You live to bring a claim in its courts.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2
                        id="for-european-union-eu-users"
                        className={sectionHeadingClass}
                    >
                        12. For European Union (EU) Users
                        <a
                            className={anchorClass}
                            href="#for-european-union-eu-users"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p>
                        If You are a European Union consumer, you will benefit
                        from any mandatory provisions of the law of the country
                        in which You are resident.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2
                        id="united-states-legal-compliance"
                        className={sectionHeadingClass}
                    >
                        13. United States Legal Compliance
                        <a
                            className={anchorClass}
                            href="#united-states-legal-compliance"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p>
                        You represent and warrant that (i) You are not located
                        in a country that is subject to the United States
                        government embargo, or that has been designated by the
                        United States government as a &quot;terrorist
                        supporting&quot; country, and (ii) You are not listed on
                        any United States government list of prohibited or
                        restricted parties.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2
                        id="severability-and-waiver"
                        className={sectionHeadingClass}
                    >
                        14. Severability and Waiver
                        <a
                            className={anchorClass}
                            href="#severability-and-waiver"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <h3 id="severability" className={subHeadingClass}>
                        14.1 Severability
                        <a
                            className={anchorClass}
                            href="#severability"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h3>
                    <p>
                        If any provision of these Terms is held to be
                        unenforceable or invalid, such provision will be changed
                        and interpreted to accomplish the objectives of such
                        provision to the greatest extent possible under
                        applicable law and the remaining provisions will
                        continue in full force and effect.
                    </p>
                    <h3 id="waiver" className={subHeadingClass}>
                        14.2 Waiver
                        <a
                            className={anchorClass}
                            href="#waiver"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h3>
                    <p>
                        Except as provided herein, the failure to exercise a
                        right or to require performance of an obligation under
                        these Terms shall not affect a party&apos;s ability to
                        exercise such right or require such performance at any
                        time thereafter nor shall the waiver of a breach
                        constitute a waiver of any subsequent breach.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2
                        id="translation-interpretation"
                        className={sectionHeadingClass}
                    >
                        15. Translation Interpretation
                        <a
                            className={anchorClass}
                            href="#translation-interpretation"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p>
                        These Terms and Conditions may have been translated if
                        We have made them available to You on our Service. You
                        agree that the original English text shall prevail in
                        the case of a dispute.
                    </p>
                </section>

                <section className={cardClass}>
                    <h2
                        id="changes-to-these-terms-and-conditions"
                        className={sectionHeadingClass}
                    >
                        16. Changes to These Terms and Conditions
                        <a
                            className={anchorClass}
                            href="#changes-to-these-terms-and-conditions"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <div className="space-y-3">
                        <p>
                            We reserve the right, at Our sole discretion, to
                            modify or replace these Terms at any time. If a
                            revision is material We will make reasonable efforts
                            to provide at least 30 days&apos; notice prior to
                            any new terms taking effect. What constitutes a
                            material change will be determined at Our sole
                            discretion.
                        </p>
                        <p>
                            By continuing to access or use Our Service after
                            those revisions become effective, You agree to be
                            bound by the revised terms. If You do not agree to
                            the new terms, in whole or in part, please stop
                            using the Service.
                        </p>
                    </div>
                </section>

                <section className={cardClass}>
                    <h2 id="contact-us" className={sectionHeadingClass}>
                        17. Contact Us
                        <a
                            className={anchorClass}
                            href="#contact-us"
                            aria-label="Link to this section"
                        >
                            #
                        </a>
                    </h2>
                    <p className="mb-2">
                        If you have any questions about these Terms and
                        Conditions, You can contact us:
                    </p>
                    <ul className={listClass}>
                        <li>
                            By email:{" "}
                            <a
                                href="mailto:aurorethomas95@gmail.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={linkClass}
                            >
                                aurorethomas95@gmail.com
                            </a>
                        </li>
                    </ul>
                </section>
            </div>

            <div className="flex justify-center pt-1">
                <a
                    href="#top"
                    className="px-4 py-2 rounded-lg text-sm font-bold text-amber-300 bg-wizard-purple/60 border border-amber-300/65 hover:bg-amber-300/15 transition"
                >
                    Back to top
                </a>
            </div>
        </div>
    )
}

export default Terms
