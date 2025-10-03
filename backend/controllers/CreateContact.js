const sendEmail = require('../config/nodemailer');
const Contact = require('../models/ContactSchema');

const createContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Input validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ 
        error: 'All fields are required (name, email, subject, message)' 
      });
    }

    // Email format validation
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        error: 'Please provide a valid email address' 
      });
    }

    // Length validation
    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ 
        error: 'Name must be between 2 and 100 characters' 
      });
    }

    if (subject.length < 5 || subject.length > 200) {
      return res.status(400).json({ 
        error: 'Subject must be between 5 and 200 characters' 
      });
    }

    if (message.length < 10 || message.length > 2000) {
      return res.status(400).json({ 
        error: 'Message must be between 10 and 2000 characters' 
      });
    }

    // Save to database first
    const newContact = new Contact({ 
      name: name.trim(), 
      email: email.toLowerCase().trim(), 
      subject: subject.trim(), 
      message: message.trim() 
    });
    
    await newContact.save();

    // Send confirmation email to user
    try {
      await sendEmail({
        to: email,
        subject: 'Thank you for contacting GDG-MMMUT!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #4285f4;">Thank you for reaching out!</h2>
            <p>Hi <strong>${name}</strong>,</p>
            <p>We have received your message regarding "<strong>${subject}</strong>".</p>
            <div style="background-color: #f8f9fa; padding: 15px; border-left: 4px solid #4285f4; margin: 20px 0;">
              <p><strong>Your message:</strong></p>
              <p style="font-style: italic;">"${message}"</p>
            </div>
            <p>Our team will review your inquiry and get back to you within 24-48 hours.</p>
            <br>
            <p>Best regards,<br><strong>GDG-MMMUT Team</strong></p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="font-size: 12px; color: #666;">
              This is an automated confirmation email. Please do not reply to this email.
            </p>
          </div>
        `
      });
      newContact.emailSent = true;
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      newContact.emailSent = false;
    }

    // Send notification email to admin
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@gdg-mmmut.com';
      await sendEmail({
        to: adminEmail,
        subject: `New Contact Form Submission: ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #db4437;">New Contact Form Submission</h2>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px;">
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Message:</strong></p>
              <div style="background-color: white; padding: 15px; border-radius: 4px; margin-top: 10px;">
                ${message}
              </div>
              <p style="margin-top: 15px;"><strong>Submitted at:</strong> ${new Date().toLocaleString()}</p>
            </div>
            <p style="margin-top: 20px;">
              <a href="${process.env.FRONTEND_URL}/admin/contacts" style="background-color: #4285f4; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                View in Admin Panel
              </a>
            </p>
          </div>
        `
      });
    } catch (adminEmailError) {
      console.error('Failed to send admin notification:', adminEmailError);
    }

    await newContact.save();

    return res.status(200).json({
      success: true,
      message: 'Your message has been received successfully. We will get back to you soon!',
      contactId: newContact._id
    });

  } catch (error) {
    console.error('Contact form error:', error);
    return res.status(500).json({ 
      error: 'Something went wrong. Please try again later.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all contacts (Admin only)
const getAllContacts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const contacts = await Contact.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Contact.countDocuments();

    return res.status(200).json({
      success: true,
      contacts,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        count: contacts.length,
        totalContacts: total
      }
    });

  } catch (error) {
    console.error('Get contacts error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch contacts' 
    });
  }
};

// Mark contact as read/responded (Admin only)
const updateContactStatus = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { status, adminNotes } = req.body;

    const contact = await Contact.findByIdAndUpdate(
      contactId,
      { 
        status: status || 'read',
        adminNotes: adminNotes || '',
        respondedAt: new Date()
      },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact status updated successfully',
      contact
    });

  } catch (error) {
    console.error('Update contact status error:', error);
    return res.status(500).json({ 
      error: 'Failed to update contact status' 
    });
  }
};

module.exports = { createContact, getAllContacts, updateContactStatus };